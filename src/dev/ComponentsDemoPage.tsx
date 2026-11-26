import { useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AxiosError, AxiosHeaders } from 'axios'
import { Link } from 'react-router'
import { LogIn, MessagesSquare, Plus, Search, SearchX, Trash } from 'lucide-react'
import { ROUTES } from '../constants/routes'
import Button from '../components/ui/Button'
import ButtonLink from '../components/ui/ButtonLink'
import ThemeToggle from '../components/layout/ThemeToggle'
import Input from '../components/form/Input'
import PasswordInput from '../components/form/PasswordInput'
import FormField from '../components/form/FormField'
import FormError from '../components/form/FormError'
import FormAlert from '../components/form/FormAlert'
import Select from '../components/form/Select'
import Pagination from '../components/ui/Pagination'
import Loader from '../components/ui/Loader'
import Skeleton from '../components/ui/Skeleton'
import EmptyState from '../components/ui/EmptyState'
import ErrorState from '../components/ui/ErrorState'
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

const sampleVendors: VendorSummary[] = [
  {
    id: 1,
    businessName: 'Lotus Lens Studio',
    category: sampleCategories[0],
    district: 'COLOMBO',
    shortDescription: 'Candid and traditional wedding photography across the island.',
    startingPrice: 150000,
    coverImageUrl: '/favicon.svg',
    averageRating: 4.6,
    reviewCount: 23,
  },
  {
    id: 2,
    businessName: 'Nuwara Feasts',
    category: sampleCategories[1],
    district: 'NUWARA_ELIYA',
    shortDescription: 'Hill-country menus for up to 500 guests.',
    startingPrice: null,
    coverImageUrl: null,
    averageRating: 5,
    reviewCount: 1,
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
    averageRating: 4.2,
    reviewCount: 148,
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
              className="rounded-pill text-body font-semibold text-fg-secondary underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-secondary"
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

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-card bg-surface p-6">
      <h2 className="text-h3 text-fg">{title}</h2>
      {children}
    </section>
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
        </div>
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

      <Section title="FormError + FormAlert">
        <FormError>Standalone field error</FormError>
        <FormAlert>Incorrect email or password.</FormAlert>
        <FormAlert variant="success">Your password has been reset.</FormAlert>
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
    </main>
  )
}
