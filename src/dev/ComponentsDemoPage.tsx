import { useState, type ReactNode } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AxiosError, AxiosHeaders } from 'axios'
import { Link } from 'react-router'
import {
  CalendarPlus,
  FileText,
  LogIn,
  MessagesSquare,
  Plus,
  Search,
  SearchX,
  Send,
  Sparkles,
  Trash,
} from 'lucide-react'
import { ROUTES } from '../constants/routes'
import Button from '../components/ui/Button'
import ButtonLink from '../components/ui/ButtonLink'
import ThemeToggle from '../components/layout/ThemeToggle'
import PageContainer from '../components/layout/PageContainer'
import Input from '../components/form/Input'
import PasswordInput from '../components/form/PasswordInput'
import CodeInput from '../components/form/CodeInput'
import Checkbox from '../components/form/Checkbox'
import FileInput from '../components/form/FileInput'
import FormField from '../components/form/FormField'
import FormError from '../components/form/FormError'
import FormAlert from '../components/form/FormAlert'
import Select from '../components/form/Select'
import Textarea from '../components/form/Textarea'
import CharacterCount from '../components/form/CharacterCount'
import Pagination from '../components/ui/Pagination'
import Loader from '../components/ui/Loader'
import Skeleton from '../components/ui/Skeleton'
import EmptyState from '../components/ui/EmptyState'
import ErrorState from '../components/ui/ErrorState'
import PromoBanner from '../components/ui/PromoBanner'
import Modal from '../components/ui/Modal'
import ConfirmModal from '../components/ui/ConfirmModal'
import { notify } from '../lib/notify'
import type { ErrorResponse } from '../types/api'
import VendorCard from '../features/vendors/components/VendorCard'
import FilterSidebar from '../features/vendors/components/FilterSidebar'
import type {
  VendorCategory,
  VendorFilters,
  VendorSummary,
} from '../features/vendors/types/vendor'

// Dev-only: every shared component + a sample RHF + Zod form

const loginSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

type LoginValues = z.infer<typeof loginSchema>

const termsSchema = z.object({
  acceptTerms: z.boolean().refine((value) => value, {
    error: 'Tick the box to agree to the Terms and Privacy Policy',
  }),
})
type TermsValues = z.infer<typeof termsSchema>

// Demo only: a required PDF up to 1 MB
const pdfSchema = z.object({
  document: z
    .instanceof(File, { error: 'Choose a PDF' })
    .nullable()
    .refine((file) => file !== null, { error: 'Choose a PDF' })
    .refine((file) => !file || /\.pdf$/i.test(file.name), { error: 'Choose a PDF file' })
    .refine((file) => !file || file.size <= 1024 * 1024, { error: 'Choose a PDF up to 1 MB' }),
})
type PdfValues = z.input<typeof pdfSchema>

// Sample data for the demo only
const sampleDistricts = [
  { value: 'colombo', label: 'Colombo' },
  { value: 'gampaha', label: 'Gampaha' },
  { value: 'kandy', label: 'Kandy' },
  { value: 'galle', label: 'Galle' },
  { value: 'jaffna', label: 'Jaffna' },
]

const districtSchema = z.object({
  district: z.string().min(1, 'Choose a district'),
})

type DistrictValues = z.infer<typeof districtSchema>

const sampleCategories: VendorCategory[] = [
  { id: 1, code: 'PHOTOGRAPHY', name: 'Photography' },
  { id: 2, code: 'CATERING', name: 'Catering' },
  { id: 3, code: 'DECORATION', name: 'Decoration' },
  { id: 4, code: 'WEDDING_ASTROLOGER', name: 'Wedding Astrologer' },
]

// One verified, one not; the others leave the field out, which also means no badge.
// No ratings: there are no real reviews yet
const sampleVendors: VendorSummary[] = [
  {
    id: 1,
    businessName: 'Lotus Lens Studio',
    category: sampleCategories[0],
    district: 'COLOMBO',
    shortDescription: 'Candid and traditional wedding photography across the island.',
    startingPrice: 150000,
    coverImageUrl: '/favicon.svg',
    verifiedDocument: true,
    averageRating: null,
    reviewCount: 0,
  },
  {
    id: 2,
    businessName: 'Nuwara Feasts',
    category: sampleCategories[1],
    district: 'NUWARA_ELIYA',
    shortDescription: 'Hill-country menus for up to 500 guests.',
    startingPrice: null,
    coverImageUrl: null,
    verifiedDocument: false,
    averageRating: null,
    reviewCount: 0,
  },
  {
    id: 3,
    businessName: 'Auspicious Times by Pandith Wijesinghe',
    category: sampleCategories[3],
    district: 'KANDY',
    shortDescription: 'Nekath readings and horoscope matching.',
    startingPrice: 15000,
    coverImageUrl: null,
    averageRating: null,
    reviewCount: 0,
  },
  {
    id: 4,
    businessName:
      'The Very Long Named Golden Lotus Wedding Decoration and Floral Design Company of Galle',
    category: sampleCategories[2],
    district: 'GALLE',
    shortDescription:
      'Full venue decoration, poruwa design, table centrepieces, fresh and artificial floral arrangements, lighting and stage backdrops for weddings, homecomings and engagement parties anywhere in the Southern Province and beyond.',
    startingPrice: 275000,
    coverImageUrl: null,
    averageRating: null,
    reviewCount: 0,
  },
]

function FilterSidebarDemo() {
  const [filters, setFilters] = useState<VendorFilters>({})

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <FilterSidebar
        value={filters}
        onChange={setFilters}
        onReset={() => setFilters({})}
        categories={sampleCategories}
      />
      <pre className="overflow-auto rounded-card-sm bg-subtle p-4 text-small text-fg lg:col-span-2">
        {JSON.stringify(filters, null, 2)}
      </pre>
    </div>
  )
}

function PaginationDemo() {
  const [manyPage, setManyPage] = useState(6)
  const [fewPage, setFewPage] = useState(0)

  return (
    <div className="flex flex-col gap-5">
      <p className="text-small text-fg-secondary">20 pages (0-based page = {manyPage})</p>
      <Pagination page={manyPage} totalPages={20} onPageChange={setManyPage} />
      <p className="text-small text-fg-secondary">3 pages</p>
      <Pagination page={fewPage} totalPages={3} onPageChange={setFewPage} />
      <p className="text-small text-fg-secondary">1 page (renders nothing below)</p>
      <Pagination page={0} totalPages={1} onPageChange={() => {}} />
    </div>
  )
}

function EmptyStateDemo() {
  const [cleared, setCleared] = useState(0)

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-card-sm border border-line-subtle">
        <EmptyState
          icon={SearchX}
          title="No vendors found"
          description="Try a different category or district, or clear your filters."
          titleAs="h3"
          action={{ label: 'Clear filters', onClick: () => setCleared((n) => n + 1) }}
        />
        {cleared > 0 && (
          <p className="pb-4 text-center text-small text-fg-secondary">
            Filters cleared {cleared}×
          </p>
        )}
      </div>
      <div className="rounded-card-sm border border-line-subtle">
        <EmptyState
          icon={MessagesSquare}
          title="No forum posts yet"
          description="When couples start a discussion, it will show up here."
          titleAs="h3"
        />
      </div>
      <div className="rounded-card-sm border border-line-subtle md:col-span-2">
        <EmptyState
          icon={MessagesSquare}
          title="No forum posts yet (actionSlot with a Link)"
          titleAs="h3"
          actionSlot={
            <Link
              to={ROUTES.FORUM}
              className="rounded-pill text-body font-semibold text-fg-brand underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
            >
              Go to the forum
            </Link>
          }
        />
      </div>
    </div>
  )
}

// Fake errors shaped like the ones useQuery would give us
const demoConfig = { headers: new AxiosHeaders() }

const backendBody: ErrorResponse = {
  timestamp: '2026-11-26T10:00:00Z',
  status: 404,
  error: 'Not Found',
  message: 'Vendor not found',
  path: '/api/v1/vendors/999',
}

const backendError = new AxiosError(
  'Request failed with status code 404',
  'ERR_BAD_REQUEST',
  demoConfig,
  undefined,
  { data: backendBody, status: 404, statusText: 'Not Found', headers: {}, config: demoConfig },
)

const networkError = new AxiosError('Network Error', 'ERR_NETWORK', demoConfig)

const unknownError = new TypeError("Cannot read properties of undefined (reading 'map')")

function ErrorStateDemo() {
  const [isRetrying, setIsRetrying] = useState(false)

  const fakeRefetch = async () => {
    setIsRetrying(true)
    await new Promise((resolve) => setTimeout(resolve, 1500)) // fake request
    setIsRetrying(false)
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-card-sm border border-line-subtle">
        <p className="px-4 pt-4 text-small text-fg-secondary">Backend ErrorResponse (404)</p>
        <ErrorState
          error={backendError}
          onRetry={fakeRefetch}
          isRetrying={isRetrying}
          titleAs="h3"
        />
      </div>
      <div className="rounded-card-sm border border-line-subtle">
        <p className="px-4 pt-4 text-small text-fg-secondary">Network error (no response)</p>
        <ErrorState error={networkError} onRetry={fakeRefetch} titleAs="h3" />
      </div>
      <div className="rounded-card-sm border border-line-subtle">
        <p className="px-4 pt-4 text-small text-fg-secondary">
          Any other error (raw text hidden), no onRetry
        </p>
        <ErrorState error={unknownError} titleAs="h3" />
      </div>
      <div className="rounded-card-sm border border-line-subtle">
        <p className="px-4 pt-4 text-small text-fg-secondary">Custom title + message</p>
        <ErrorState
          title="Couldn't load forum posts"
          message="The forum is taking a break. Please come back soon."
          titleAs="h3"
        />
      </div>
    </div>
  )
}

function ModalDemo() {
  const [formOpen, setFormOpen] = useState(false)
  const [longOpen, setLongOpen] = useState(false)
  const [nestedOpen, setNestedOpen] = useState(false)
  const [savedTask, setSavedTask] = useState<string | null>(null)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-3">
        <Button leftIcon={<CalendarPlus />} onClick={() => setFormOpen(true)}>
          Open form modal
        </Button>
        <Button variant="outline" leftIcon={<FileText />} onClick={() => setLongOpen(true)}>
          Open long modal
        </Button>
      </div>
      {savedTask && <FormAlert variant="success">Task added: {savedTask}</FormAlert>}
      <p className="text-small text-fg-secondary">
        Long text below so you can check the page doesn't scroll behind an open modal.
      </p>

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title="Add a task"
        description="Tasks show up on your wedding checklist."
        icon={CalendarPlus}
        size="sm"
        footerStart={
          <button
            type="button"
            onClick={() => setFormOpen(false)}
            className="rounded-pill font-semibold text-fg-brand underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
          >
            Skip for now
          </button>
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="demo-task-form">
              Add task
            </Button>
          </>
        }
      >
        <form
          id="demo-task-form"
          noValidate
          className="flex flex-col gap-4 pb-1"
          onSubmit={(event) => {
            event.preventDefault()
            const name = new FormData(event.currentTarget).get('task')
            setSavedTask(typeof name === 'string' && name.trim() ? name : 'Untitled task')
            setFormOpen(false)
          }}
        >
          <FormField label="Task name">
            <Input name="task" placeholder="Book the photographer" data-autofocus />
          </FormField>
          <FormField label="District">
            <Select options={sampleDistricts} placeholder="Select a district" />
          </FormField>
        </form>
      </Modal>

      <Modal
        open={longOpen}
        onClose={() => setLongOpen(false)}
        title="Terms for vendors"
        description="Scroll to read everything."
        icon={FileText}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setNestedOpen(true)}>
              Second modal
            </Button>
            <Button onClick={() => setLongOpen(false)}>I agree</Button>
          </>
        }
      >
        <div className="flex flex-col gap-3 text-fg-secondary">
          {Array.from({ length: 14 }, (_, i) => (
            <p key={i}>
              {i + 1}. Vendors must keep their packages, prices and availability up to date, reply
              to couples within two working days, and honour every confirmed booking unless both
              sides agree to cancel it.
            </p>
          ))}
        </div>
      </Modal>

      <Modal
        open={nestedOpen}
        onClose={() => setNestedOpen(false)}
        title="Second modal"
        description="Close this one; the first stays open and the page stays locked."
        size="sm"
        footer={<Button onClick={() => setNestedOpen(false)}>Close</Button>}
      />

      <div className="flex flex-col gap-2 text-small text-fg-tertiary">
        {Array.from({ length: 6 }, (_, i) => (
          <p key={i}>Filler line {i + 1} to make the page taller.</p>
        ))}
      </div>
    </div>
  )
}

function ConfirmModalDemo() {
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [publishOpen, setPublishOpen] = useState(false)
  const [shouldFail, setShouldFail] = useState(false)
  const [result, setResult] = useState<string | null>(null)

  const fakeDelete = async () => {
    await new Promise((resolve) => setTimeout(resolve, 1500)) // fake API call
    if (shouldFail) throw networkError
    setResult('Post deleted.')
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="danger" leftIcon={<Trash />} onClick={() => setDeleteOpen(true)}>
          Delete post
        </Button>
        <Button leftIcon={<Send />} onClick={() => setPublishOpen(true)}>
          Publish post
        </Button>
        <label className="flex items-center gap-2 text-body text-fg">
          <input
            type="checkbox"
            checked={shouldFail}
            onChange={(event) => setShouldFail(event.target.checked)}
            className="size-4 accent-secondary"
          />
          Make delete fail (network error)
        </label>
      </div>
      {result && <FormAlert variant="success">{result}</FormAlert>}

      <ConfirmModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        variant="danger"
        title="Delete this post?"
        message="Your post and all its replies will be removed. This can't be undone."
        confirmLabel="Delete"
        cancelLabel="Keep post"
        onConfirm={fakeDelete}
      />

      <ConfirmModal
        open={publishOpen}
        onClose={() => setPublishOpen(false)}
        icon={Send}
        title="Publish this post?"
        message="Everyone on the forum will be able to see it."
        confirmLabel="Publish"
        onConfirm={() => setResult('Post published.')}
      />
    </div>
  )
}

function ToastDemo() {
  const fakeSave = () =>
    new Promise<string>((resolve) => setTimeout(() => resolve('Lotus Lens Studio'), 1500))

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" onClick={() => notify.success('Your changes were saved.')}>
          Success
        </Button>
        <Button
          variant="outline"
          onClick={() => notify.info('New vendors were added in your district.')}
        >
          Info
        </Button>
        <Button variant="outline" onClick={() => notify.error(backendError)}>
          Backend error
        </Button>
        <Button variant="outline" onClick={() => notify.error(networkError)}>
          Network error
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            notify.promise(fakeSave(), {
              loading: 'Saving vendor…',
              success: (name) => `${name} was added to your list.`,
            })
          }
        >
          Promise
        </Button>
      </div>
      <p className="text-small text-fg-secondary">
        Bottom-right on desktop, top-centre on mobile. Alt+T moves focus to the toasts.
      </p>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-card bg-surface p-6">
      <h2 className="text-h3 text-fg">{title}</h2>
      {children}
    </section>
  )
}

function CodeInputDemo() {
  const [code, setCode] = useState('')
  const [wrongCode, setWrongCode] = useState('123456')

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <FormField label="Verification code" hint="Type or paste the 6-digit code.">
        <CodeInput value={code} onChange={setCode} />
      </FormField>
      <FormField label="With error" error="That code is wrong or has expired.">
        <CodeInput value={wrongCode} onChange={setWrongCode} />
      </FormField>
      <FormField label="Disabled">
        <CodeInput value="12" onChange={() => {}} disabled />
      </FormField>
      <p className="text-body text-fg-secondary">
        Value: <span className="font-medium text-fg">{code || '(empty)'}</span>
      </p>
    </div>
  )
}

function FileInputDemo() {
  const [plainFile, setPlainFile] = useState<File | null>(null)
  const [sent, setSent] = useState<string | null>(null)
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<PdfValues>({
    resolver: zodResolver(pdfSchema),
    defaultValues: { document: null },
  })

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <FormField label="Plain" hint="Any file type.">
        <FileInput value={plainFile} onChange={setPlainFile} />
      </FormField>
      <FormField label="Disabled">
        <FileInput value={null} onChange={() => {}} disabled />
      </FormField>
      <form
        onSubmit={handleSubmit((values) => setSent(values.document?.name ?? null))}
        noValidate
        className="flex flex-col gap-4"
      >
        {sent && <FormAlert variant="success">Would upload {sent} (demo).</FormAlert>}
        <Controller
          control={control}
          name="document"
          render={({ field }) => (
            <FormField
              label="Business document"
              hint="PDF, up to 1 MB (demo limit)."
              error={errors.document?.message}
            >
              <FileInput
                ref={field.ref}
                name={field.name}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                accept="application/pdf,.pdf"
                buttonLabel="Choose PDF"
                changeLabel="Choose another PDF"
              />
            </FormField>
          )}
        />
        <Button type="submit" className="self-start">
          Submit (try without a file)
        </Button>
      </form>
    </div>
  )
}

function CheckboxDemo() {
  const [agreed, setAgreed] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TermsValues>({
    resolver: zodResolver(termsSchema),
    defaultValues: { acceptTerms: false },
  })

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <form
        onSubmit={handleSubmit(() => setAgreed(true))}
        noValidate
        className="flex flex-col gap-4"
      >
        {agreed && <FormAlert variant="success">Thanks for agreeing (demo).</FormAlert>}
        <Checkbox
          label={
            <>
              I agree to the{' '}
              <Link to={ROUTES.TERMS} className="font-medium text-fg-brand underline">
                Terms
              </Link>{' '}
              and{' '}
              <Link to={ROUTES.PRIVACY} className="font-medium text-fg-brand underline">
                Privacy Policy
              </Link>
            </>
          }
          error={errors.acceptTerms?.message}
          {...register('acceptTerms')}
        />
        <Button type="submit" className="self-start">
          Submit (try without ticking)
        </Button>
      </form>
      <div className="flex flex-col gap-4">
        <Checkbox label="Disabled" disabled />
        <Checkbox label="Disabled and ticked" disabled defaultChecked />
        <Checkbox label="A long label wraps onto the next line instead of being cut off, even on a narrow phone screen." />
      </div>
    </div>
  )
}

function SampleLoginForm() {
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) })

  const onSubmit = async (values: LoginValues) => {
    setResult(null)
    await new Promise((resolve) => setTimeout(resolve, 1000)) // fake API call
    if (values.email === 'wrong@example.com') {
      setResult({ ok: false, message: 'Incorrect email or password.' })
    } else {
      setResult({ ok: true, message: `Signed in as ${values.email} (demo).` })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex max-w-md flex-col gap-5">
      {result && (
        <FormAlert variant={result.ok ? 'success' : 'error'}>{result.message}</FormAlert>
      )}
      <FormField label="Email" error={errors.email?.message}>
        <Input
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          {...register('email')}
        />
      </FormField>
      <FormField label="Password" error={errors.password?.message}>
        <PasswordInput
          autoComplete="current-password"
          placeholder="Your password"
          {...register('password')}
        />
      </FormField>
      <Button
        type="submit"
        variant="gradient"
        fullWidth
        isLoading={isSubmitting}
        leftIcon={<LogIn />}
      >
        Log in
      </Button>
      <p className="text-small text-fg-secondary">
        Tip: use wrong@example.com to see the error alert.
      </p>
    </form>
  )
}

function SampleSelectForm() {
  const [chosen, setChosen] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DistrictValues>({ resolver: zodResolver(districtSchema) })

  const onSubmit = (values: DistrictValues) => {
    const label = sampleDistricts.find((d) => d.value === values.district)?.label
    setChosen(label ?? values.district)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex max-w-md flex-col gap-5">
      {chosen && <FormAlert variant="success">You chose {chosen}.</FormAlert>}
      <FormField label="District" error={errors.district?.message}>
        <Select
          options={sampleDistricts}
          placeholder="Select a district"
          {...register('district')}
        />
      </FormField>
      <Button type="submit">Submit</Button>
    </form>
  )
}

export default function ComponentsDemoPage() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-h1 text-fg">Components</h1>
        <ThemeToggle />
      </header>

      <Section title="Button — variants (one size, 36px)">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="gradient">Gradient</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger" leftIcon={<Trash />}>
            Delete
          </Button>
        </div>
      </Section>

      <Section title="Button — states">
        <div className="flex flex-wrap gap-3">
          <Button leftIcon={<Plus />}>With icon</Button>
          <Button isLoading>Saving</Button>
          <Button disabled>Disabled</Button>
          <Button variant="outline" disabled>
            Disabled outline
          </Button>
        </div>
        <Button fullWidth>Full width</Button>
      </Section>

      <Section title="Button — iconOnly (36×36, aria-label required)">
        <div className="flex flex-wrap items-center gap-3">
          <Button iconOnly aria-label="Add">
            <Plus aria-hidden="true" />
          </Button>
          <Button iconOnly variant="gradient" aria-label="Log in">
            <LogIn aria-hidden="true" />
          </Button>
          <Button iconOnly variant="outline" aria-label="Search">
            <Search aria-hidden="true" />
          </Button>
          <Button iconOnly variant="secondary" aria-label="Open messages">
            <MessagesSquare aria-hidden="true" />
          </Button>
          <Button iconOnly variant="danger" aria-label="Delete">
            <Trash aria-hidden="true" />
          </Button>
          <Button iconOnly isLoading aria-label="Saving">
            <Plus aria-hidden="true" />
          </Button>
          <Button iconOnly disabled aria-label="Add (disabled)">
            <Plus aria-hidden="true" />
          </Button>
        </div>
      </Section>

      <Section title="ButtonLink — links that look like buttons">
        <div className="flex flex-wrap items-center gap-3">
          <ButtonLink to={ROUTES.LOGIN} variant="outline">
            Login
          </ButtonLink>
          <ButtonLink to={ROUTES.REGISTER} variant="gradient">
            Register
          </ButtonLink>
          <ButtonLink to={ROUTES.VENDORS} variant="secondary" leftIcon={<Search />}>
            Browse vendors
          </ButtonLink>
          <ButtonLink to={ROUTES.HOME} iconOnly aria-label="Go to home page">
            <LogIn aria-hidden="true" />
          </ButtonLink>
          <ButtonLink href="https://example.com" variant="outline">
            External (new tab)
          </ButtonLink>
        </div>
        <ButtonLink to={ROUTES.REGISTER} variant="gradient" fullWidth>
          Full width link
        </ButtonLink>
      </Section>

      <Section title="Auth button (gradient + fullWidth, auth pages only)">
        <div className="flex max-w-md flex-col gap-3">
          <Button variant="gradient" fullWidth leftIcon={<LogIn />}>
            Log in
          </Button>
          <Button variant="gradient" fullWidth isLoading>
            Creating account
          </Button>
        </div>
      </Section>

      <Section title="Input + FormField">
        <div className="grid gap-5 md:grid-cols-2">
          <FormField label="Name">
            <Input placeholder="Placeholder text" />
          </FormField>
          <FormField label="With hint" hint="We never share your email.">
            <Input type="email" placeholder="you@example.com" />
          </FormField>
          <FormField label="With error" error="This field is required">
            <Input defaultValue="Wrong value" />
          </FormField>
          <FormField label="Disabled">
            <Input disabled defaultValue="Can't edit this" />
          </FormField>
          <FormField label="Right slot">
            <Input
              placeholder="Search vendors"
              rightSlot={<Search className="mr-2 text-fg-secondary" aria-hidden="true" />}
            />
          </FormField>
          <FormField label="Password">
            <PasswordInput placeholder="Your password" />
          </FormField>
          <FormField label="Left slot (prefix)" hint="Sri Lankan mobile, starts with +94. E.g. 77 123 4567">
            <Input type="tel" inputMode="tel" placeholder="77 123 4567" leftSlot="+94" />
          </FormField>
          <FormField label="Left slot, error" error="Enter a Sri Lankan mobile number, e.g. 77 123 4567">
            <Input type="tel" defaultValue="11 234 567" leftSlot="+94" />
          </FormField>
          <FormField label="Left slot, disabled">
            <Input type="tel" disabled defaultValue="77 123 4567" leftSlot="+94" />
          </FormField>
          <FormField label="Left slot (icon)">
            <Input placeholder="Search guests" leftSlot={<Search />} />
          </FormField>
        </div>
      </Section>

      <Section title="CodeInput + FormField">
        <CodeInputDemo />
      </Section>

      <Section title="Checkbox">
        <CheckboxDemo />
      </Section>

      <Section title="FileInput + FormField">
        <FileInputDemo />
      </Section>

      <Section title="Select + FormField">
        <div className="grid gap-5 md:grid-cols-2">
          <FormField label="Plain">
            <Select options={sampleDistricts} />
          </FormField>
          <FormField label="With placeholder">
            <Select options={sampleDistricts} placeholder="Select a district" />
          </FormField>
          <FormField label="Disabled">
            <Select options={sampleDistricts} defaultValue="kandy" disabled />
          </FormField>
          <FormField label="With error" error="Choose a district">
            <Select options={sampleDistricts} placeholder="Select a district" />
          </FormField>
        </div>
        <h3 className="text-h4 text-fg">Required select (React Hook Form + Zod)</h3>
        <SampleSelectForm />
      </Section>

      <Section title="Textarea + FormField">
        <div className="grid gap-5 md:grid-cols-2">
          <FormField label="Plain">
            <Textarea placeholder="Write your message" />
          </FormField>
          <FormField label="With hint" hint="At least 10 characters.">
            <Textarea placeholder="Write your message" />
          </FormField>
          <FormField label="With error" error="Use at least 10 characters">
            <Textarea defaultValue="Too short" />
          </FormField>
          <FormField label="Disabled">
            <Textarea disabled defaultValue="Can't edit this" />
          </FormField>
        </div>
        <h3 className="text-h4 text-fg">CharacterCount (under a Textarea)</h3>
        <div className="grid gap-5 md:grid-cols-3">
          <CharacterCount id="demo-count-ok" count={120} min={10} max={2000} />
          <CharacterCount id="demo-count-near" count={460} max={500} />
          <CharacterCount id="demo-count-over" count={512} max={500} />
          <CharacterCount id="demo-count-subject" count={505} max={500} subject="Your note" />
        </div>
        <p className="text-small text-fg-secondary">
          The last one has <code>subject=&quot;Your note&quot;</code>: screen readers hear &quot;Your
          note is over the 500 character limit.&quot;
        </p>
      </Section>

      <Section title="FormError + FormAlert">
        <FormError>Standalone field error</FormError>
        <FormAlert>Incorrect email or password.</FormAlert>
        <FormAlert variant="success">Your password has been reset.</FormAlert>
        <FormAlert variant="info">Your application is under review.</FormAlert>
        <FormAlert className="max-w-xl">
          We couldn't save your changes because the server took too long to respond. Please
          check your connection and try again.
        </FormAlert>
      </Section>

      <Section title="Sample form (React Hook Form + Zod)">
        <SampleLoginForm />
      </Section>

      <Section title="VendorCard (features/vendors)">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {sampleVendors.map((vendor) => (
            <VendorCard key={vendor.id} vendor={vendor} />
          ))}
        </div>
      </Section>

      <Section title="FilterSidebar (features/vendors)">
        <FilterSidebarDemo />
      </Section>

      <Section title="Pagination">
        <PaginationDemo />
      </Section>

      <Section title="Loader">
        <p className="text-small text-fg-secondary">sm / md / lg (label hidden, read by screen readers)</p>
        <div className="flex flex-wrap items-center gap-6">
          <Loader size="sm" />
          <Loader />
          <Loader size="lg" />
        </div>
        <p className="text-small text-fg-secondary">Visible label</p>
        <div className="flex flex-wrap items-center gap-6">
          <Loader size="sm" showLabel />
          <Loader showLabel label="Loading vendors…" />
          <Loader size="lg" showLabel />
        </div>
        <p className="text-small text-fg-secondary">Centred (fills its area)</p>
        <div className="flex h-48 flex-col rounded-card-sm border border-line-default">
          <Loader size="lg" centered showLabel label="Loading forum posts…" />
        </div>
      </Section>

      <Section title="Skeleton">
        <p className="text-small text-fg-secondary">Card placeholders</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="flex flex-col gap-3 rounded-card-sm border border-line-subtle p-3">
              <Skeleton className="aspect-video w-full rounded-input" />
              <Skeleton className="h-4 w-3/4 rounded-pill" />
              <Skeleton className="h-3 w-1/2 rounded-pill" />
            </div>
          ))}
        </div>
        <p className="text-small text-fg-secondary">List placeholders (with a hidden Loader for screen readers)</p>
        <div className="flex flex-col gap-3">
          <Loader className="sr-only" label="Loading posts…" />
          {[1, 2, 3].map((n) => (
            <div key={n} className="flex items-center gap-3">
              <Skeleton className="size-10 shrink-0 rounded-pill" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-2/3 rounded-pill" />
                <Skeleton className="h-3 w-1/3 rounded-pill" />
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="EmptyState">
        <EmptyStateDemo />
      </Section>

      <Section title="ErrorState">
        <ErrorStateDemo />
      </Section>

      <Section title="PromoBanner">
        <PromoBanner
          eyebrow="Wedding gallery"
          title="Real weddings, real feedback"
          description="Photos shared by couples who planned on Start My Wedding."
          action={{ label: 'Share your wedding', to: ROUTES.GALLERY, icon: Sparkles }}
        />
        <PromoBanner
          title="No eyebrow, action without an icon"
          description="Shorter banner to check the circles and the stacked mobile layout."
          action={{ label: 'Browse vendors', to: ROUTES.VENDORS }}
        />
        <PromoBanner title="Title only, no action" />
        {/* Page-header version: a second h1 is fine on this dev page */}
        <PromoBanner
          titleAs="h1"
          eyebrow="Community forum"
          title="Banner as the page header"
          description="Renders a header with an h1, and a custom action in actionSlot."
          actionSlot={
            <Button
              variant="secondary"
              leftIcon={<Plus aria-hidden="true" />}
              onClick={() => notify.info('Starting discussions is coming soon')}
            >
              Start a discussion
            </Button>
          }
        />
      </Section>

      <Section title="Modal">
        <ModalDemo />
      </Section>

      <Section title="ConfirmModal">
        <ConfirmModalDemo />
      </Section>

      <Section title="Toast (notify)">
        <ToastDemo />
      </Section>

      <Section title="PageContainer (components/layout)">
        <p className="text-small text-fg-secondary">
          Same width and side padding as the Navbar and Footer (max-w-6xl, px-4 / sm:px-6). This
          demo page is narrower, so only the padding shows here.
        </p>
        <div className="rounded-card-sm bg-subtle">
          <PageContainer className="py-6">
            <div className="rounded-input border-2 border-dashed border-line-default p-4 text-body text-fg">
              Page content lines up with the navbar logo and the footer text.
            </div>
          </PageContainer>
        </div>
      </Section>

      <Section title="DashboardSidebar (components/layout)">
        <p className="text-small text-fg-secondary">
          Not shown live here: it is sticky, full height and its Log out really logs you out. See
          it on <code>/vendor</code> (SMW-117). Each dashboard layout passes its own links; link
          only pages that are built.
        </p>
        <pre className="overflow-auto rounded-card-sm bg-subtle p-4 text-small text-fg">
          {`import { Outlet } from 'react-router'
import { ListChecks, Wallet } from 'lucide-react'
import DashboardSidebar, { type SidebarLink } from '../components/layout/DashboardSidebar'
import ThemeToggle from '../components/layout/ThemeToggle'
import { ROUTES } from '../constants/routes'

const LINKS: SidebarLink[] = [
  { label: 'Tasks', to: ROUTES.COUPLE_TASKS, icon: ListChecks },
  { label: 'Budget', to: ROUTES.COUPLE_BUDGET, icon: Wallet },
  // end: true only for a home link like ROUTES.COUPLE
]

export default function CoupleLayout() {
  return (
    <div className="min-h-svh md:flex">
      <DashboardSidebar label="Couple" links={LINKS} footer={<ThemeToggle />} />
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex flex-1 flex-col">
          <Outlet />
        </main>
      </div>
    </div>
  )
}`}
        </pre>
      </Section>
    </main>
  )
}