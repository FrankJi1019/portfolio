import type { FC } from "react"
import { useForm, Controller } from "react-hook-form"
import type { AboutResponse } from "../../types/portfolio"
import { PageHeader } from "../../components/FormControls"
import { RichTextField } from "../../components/RichTextField"
import { useSaveHandler } from "../../hooks/useSaveHandler"
import { type UserRole } from "../../providers/AuthProvider"

interface AboutPageProps {
  content: AboutResponse
  userRole: UserRole
  onSave: (data: AboutResponse) => Promise<void> | void
}

const AboutPage: FC<AboutPageProps> = ({ content, userRole, onSave }) => {
  const { control, handleSubmit, reset, formState: { isDirty } } = useForm<AboutResponse>({
    defaultValues: content,
  })

  const { handleSave, isSaving } = useSaveHandler(onSave, reset)

  const isReadOnly = userRole !== 'AUTHENTICATED'

  return (
    <div className="max-w-2xl h-full flex flex-col">
      <PageHeader
        title="About"
        description="Your bio displayed in the About section."
        onRevert={() => reset(content)}
        onSave={handleSubmit(handleSave)}
        isSaveDisabled={!isDirty}
        isSaving={isSaving}
        userRole={userRole}
      />
      <Controller
        name="about"
        control={control}
        render={({ field }) => (
          <RichTextField label="Bio" value={field.value} onChange={field.onChange} legacyTextStyle="blankLines" fill className="flex-1 min-h-0" disabled={isReadOnly} />
        )}
      />
    </div>
  )
}

export default AboutPage
