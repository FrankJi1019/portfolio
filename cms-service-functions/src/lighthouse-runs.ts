import { GetObjectCommand, ListObjectsV2Command, NoSuchKey, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const BUCKET_NAME = "portfolio-lighthouse-218448085940-ap-southeast-2-an";
const SUMMARY_FILE = "summary.json";
const SUPPORTED_SCHEMA_VERSION = 1;
const MAX_RUNS = 100;
const REPORT_LINK_SECONDS = 60 * 60;
const CACHE_SECONDS = 60;

type FormFactor = "mobile" | "desktop";

interface SummaryResult {
  scores: Record<string, number>;
  metrics: Record<string, number>;
  reportFile: string;
}

interface RunSummary {
  schemaVersion: number;
  createdAt: string;
  commitSha: string;
  results: Partial<Record<FormFactor, SummaryResult>>;
}

const s3 = new S3Client({});

const listRunFolders = async (): Promise<string[]> => {
  const folders: string[] = [];
  let continuationToken: string | undefined;

  do {
    const response = await s3.send(
      new ListObjectsV2Command({ Bucket: BUCKET_NAME, Delimiter: "/", ContinuationToken: continuationToken })
    );
    folders.push(...(response.CommonPrefixes ?? []).flatMap(({ Prefix }) => (Prefix ? [Prefix] : [])));
    continuationToken = response.NextContinuationToken;
  } while (continuationToken);

  return folders.sort().reverse().slice(0, MAX_RUNS);
};

const readSummary = async (folder: string): Promise<RunSummary | null> => {
  try {
    const response = await s3.send(new GetObjectCommand({ Bucket: BUCKET_NAME, Key: `${folder}${SUMMARY_FILE}` }));
    const summary = JSON.parse((await response.Body?.transformToString()) ?? "") as RunSummary;
    if (summary.schemaVersion !== SUPPORTED_SCHEMA_VERSION) {
      console.warn(`Skipping ${folder}: unsupported summary schema ${summary.schemaVersion}`);
      return null;
    }
    return summary;
  } catch (error) {
    if (error instanceof NoSuchKey) {
      console.warn(`Skipping ${folder}: no ${SUMMARY_FILE}`);
      return null;
    }
    throw error;
  }
};

const createReportUrl = (folder: string, reportFile: string): Promise<string> =>
  getSignedUrl(s3, new GetObjectCommand({ Bucket: BUCKET_NAME, Key: `${folder}${reportFile}` }), {
    expiresIn: REPORT_LINK_SECONDS,
  });

const toApiRun = async (folder: string, summary: RunSummary) => {
  const entries = await Promise.all(
    Object.entries(summary.results).map(async ([formFactor, result]) => [
      formFactor,
      { scores: result.scores, metrics: result.metrics, reportUrl: await createReportUrl(folder, result.reportFile) },
    ])
  );

  return {
    id: folder.replace(/\/$/, ""),
    createdAt: summary.createdAt,
    commitSha: summary.commitSha,
    results: Object.fromEntries(entries),
  };
};

const handler = async () => {
  try {
    const folders = await listRunFolders();
    const summaries = await Promise.all(folders.map(async (folder) => ({ folder, summary: await readSummary(folder) })));
    const runs = await Promise.all(
      summaries.flatMap(({ folder, summary }) => (summary ? [toApiRun(folder, summary)] : []))
    );

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": `public, max-age=${CACHE_SECONDS}`,
      },
      body: JSON.stringify({ runs }),
    };
  } catch (error) {
    console.error("Failed to load Lighthouse runs", error);
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Could not load Lighthouse runs." }),
    };
  }
};

export { handler };
