import { useMemo, useState } from 'react'
import { Icon } from '@iconify/react'
import Select from '@/components/ui/Select'
import Button from '@/components/ui/Button'
import Table from '@/components/ui/Table'
import IconButton from '@/components/ui/IconButton'
import FileActions from '@/components/ui/FileActions'
import FormField from '@/components/form/FormField'
import { trainingDocumentDownloadUrl } from '@/services/trainingDocumentService'
import { useTrainingCategories } from '@/hooks/useTrainingCategories'
import { useAllTrainingDocuments } from '@/hooks/useAllTrainingDocuments'
import { useListFilters } from '@/hooks/useListFilters'
import { fmtDate } from '@/pages/training/utils/trainingFormat'
import { useAuth } from '@/store/useAuth'
import DeleteDocumentModal from '@/pages/training/components/DeleteDocumentModal'
import UploadDocumentModal from '@/pages/training/components/UploadDocumentModal'
import AssignDocumentModal from '@/pages/training/components/AssignDocumentModal'
import TrainingDocTitle from '@/pages/training/components/TrainingDocTitle'
import Value from '@/components/ui/Value'

const LIMIT = 10

const columns = [
  { key: 'title', header: 'Title', render: (d) => <TrainingDocTitle title={d.title} mimeType={d.mimeType} /> },
  { key: 'category', header: 'Category', render: (d) => <Value value={d.category?.name} /> },
  { key: 'uploadedBy', header: 'Uploaded By', render: (d) => <Value value={d.uploadedByUser?.employee?.fullName} /> },
  { key: 'uploaded', header: 'Uploaded', className: 'whitespace-nowrap tabular-nums text-fg-muted', render: (d) => fmtDate(d.uploadDate ?? d.createdAt) },
]

export default function DocumentsTab() {
  const { filters, page, setFilter, setPage } = useListFilters({ category: null })
  const { category } = filters
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [assignTarget, setAssignTarget] = useState(null)
  const [showUpload, setShowUpload] = useState(false)
  const { can } = useAuth()
  const { data: categories = [], isLoading: categoriesLoading } = useTrainingCategories()
  const categoryOptions = categories.map((c) => ({ value: c.id, label: c.name }))

  const params = useMemo(
    () => ({ page, limit: LIMIT, ...(category ? { categoryId: category.value } : {}) }),
    [page, category],
  )
  const { data, isLoading, isFetching, isError, error, refetch } = useAllTrainingDocuments(params)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="w-full sm:w-64">
          <FormField label="Category">
            <Select
              isClearable
              options={categoryOptions}
              isLoading={categoriesLoading}
              value={category}
              onChange={(opt) => setFilter('category', opt ?? null)}
              placeholder="Any category"
            />
          </FormField>
        </div>
        {can('training', 'upload') && (
          <Button variant="primary" onClick={() => setShowUpload(true)}>
            <Icon icon="lucide:upload" width="16" height="16" aria-hidden />
            Upload Document
          </Button>
        )}
      </div>

      <Table
        caption="Training documents"
        columns={columns}
        rows={data?.rows ?? []}
        meta={data?.meta}
        onPageChange={setPage}
        isLoading={isLoading}
        isFetching={isFetching}
        loadingRows={LIMIT}
        error={isError ? error : null}
        onRetry={() => refetch()}
        emptyIcon="lucide:file-text"
        emptyMessage="No documents match this filter"
        rowActions={(doc) => (
          <>
            <FileActions url={trainingDocumentDownloadUrl(doc.id)} mimeType={doc.mimeType} name={doc.title} />
            {can('training', 'assign') && (
              <IconButton icon="lucide:user-plus" label="Assign document" variant="ghost" size="sm" onClick={() => setAssignTarget(doc)} />
            )}
            <IconButton icon="lucide:trash-2" label="Delete document" variant="ghost-danger" size="sm" onClick={() => setDeleteTarget(doc)} />
          </>
        )}
      />

      {deleteTarget && <DeleteDocumentModal document={deleteTarget} onClose={() => setDeleteTarget(null)} />}
      {assignTarget && <AssignDocumentModal document={assignTarget} onClose={() => setAssignTarget(null)} />}
      {showUpload && <UploadDocumentModal onClose={() => setShowUpload(false)} />}
    </div>
  )
}
