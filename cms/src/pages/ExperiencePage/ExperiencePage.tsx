import type { FC } from "react"
import { useForm, useFieldArray, Controller } from "react-hook-form"
import type { ExperienceResponse, Role } from "../../types/portfolio"
import { PageHeader, Field, DateField } from "../../components/FormControls"
import { RichTextField } from "../../components/RichTextField"
import CollapsibleEntryCard from "../../components/CollapsibleEntryCard"
import { formatDateRange, joinSubheading } from "../../utils/subheading"
import { SortableList, SortableItem } from "../../components/SortableList"
import { useSaveHandler } from "../../hooks/useSaveHandler"
import type { UserRole } from "../../providers/AuthProvider"

interface ExperiencePageProps {
  content: ExperienceResponse
  onSave: (data: ExperienceResponse) => Promise<void> | void
  userRole: UserRole
}

const emptyRole: Role = {
  title: "",
  company: "",
  startDate: "",
  endDate: "",
  isCurrentRole: false,
  description: "",
}

const ExperiencePage: FC<ExperiencePageProps> = ({ content, onSave, userRole }) => {
  const { control, handleSubmit, reset, watch, formState: { isDirty } } = useForm<ExperienceResponse>({
    defaultValues: content,
  })

  const { fields, prepend, remove, move } = useFieldArray({ control, name: "experience" })
  const { handleSave, isSaving } = useSaveHandler(onSave, reset)

  const isReadOnly = userRole !== 'AUTHENTICATED'

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Experience"
        onRevert={() => reset(content)}
        onAdd={() => prepend(emptyRole)}
        onSave={handleSubmit(handleSave)}
        isSaveDisabled={!isDirty}
        isSaving={isSaving}
        userRole={userRole}
      />
      <SortableList items={fields} onReorder={move} disabled={isReadOnly}>
        <div className="space-y-4 pl-8">
          {fields.map((field, i) => {
            const [title, company, startDate, endDate, isCurrentRole] = watch([
              `experience.${i}.title`,
              `experience.${i}.company`,
              `experience.${i}.startDate`,
              `experience.${i}.endDate`,
              `experience.${i}.isCurrentRole`,
            ])
            return (
              <SortableItem key={field.id} id={field.id} disabled={isReadOnly}>
                <CollapsibleEntryCard
                  heading={title}
                  subheading={joinSubheading(company, formatDateRange(startDate, endDate, isCurrentRole))}
                  placeholderHeading="New role"
                  onRemove={() => remove(i)}
                  disabled={isReadOnly}
                >
                  <div className="grid grid-cols-2 gap-4">
                    <Controller
                      name={`experience.${i}.title`}
                      control={control}
                      render={({ field }) => (
                        <Field label="Job Title" value={field.value} onChange={field.onChange} disabled={isReadOnly} />
                      )}
                    />
                    <Controller
                      name={`experience.${i}.company`}
                      control={control}
                      render={({ field }) => (
                        <Field label="Company" value={field.value} onChange={field.onChange} disabled={isReadOnly} />
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <Controller
                      name={`experience.${i}.startDate`}
                      control={control}
                      render={({ field }) => (
                        <DateField label="Start Date" value={field.value} onChange={field.onChange} disabled={isReadOnly} />
                      )}
                    />
                    {!isCurrentRole && (
                      <Controller
                        name={`experience.${i}.endDate`}
                        control={control}
                        render={({ field }) => (
                          <DateField label="End Date" value={field.value} onChange={field.onChange} disabled={isReadOnly} />
                        )}
                      />
                    )}
                  </div>
                  <div className="mt-3">
                    <Controller
                      name={`experience.${i}.isCurrentRole`}
                      control={control}
                      render={({ field }) => (
                        <label className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={field.value}
                            onChange={field.onChange}
                            disabled={isReadOnly}
                            className="accent-blue-600 w-4 h-4 rounded disabled:opacity-60 disabled:cursor-not-allowed"
                          />
                          <span className="text-xs text-gray-500 dark:text-gray-400">I currently work here</span>
                        </label>
                      )}
                    />
                  </div>
                  <Controller
                    name={`experience.${i}.description`}
                    control={control}
                    render={({ field }) => (
                      <RichTextField label="Description" value={field.value} onChange={field.onChange} legacyTextStyle="lines" tall className="mt-4" disabled={isReadOnly} />
                    )}
                  />
                </CollapsibleEntryCard>
              </SortableItem>
            )
          })}
        </div>
      </SortableList>
    </div>
  )
}

export default ExperiencePage
