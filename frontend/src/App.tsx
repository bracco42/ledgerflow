
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react'

import {
  LayoutDashboard,
  Wallet,
  ArrowLeftRight,
  History,
  Settings,
  Search,
  Bell,
  Users,
  Activity,
  Plus,
  X,
  CheckCircle2,
  Menu,
  ChevronLeft,
  ChevronRight,
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCw,
} from 'lucide-react'

import Transfers from './components/Transfers'

type Account = {
  id: string
  accountNumber: string
  accountHolder: string
  balance: number
  createdAt: string
}

type CreateAccountRequest = {
  accountNumber: string
  accountHolder: string
  initialBalance: number
}

type Transfer = {
  id: string
  sourceAccountId: string
  sourceAccountNumber: string
  sourceAccountHolder: string
  destinationAccountId: string
  destinationAccountNumber: string
  destinationAccountHolder: string
  amount: number
  createdAt: string
}

type TransferPage = {
  content: Transfer[]
  totalElements: number
  totalPages: number
  number: number
  size: number
  first: boolean
  last: boolean
}

type Section =
  | 'Dashboard'
  | 'Accounts'
  | 'Transfers'
  | 'Transactions'
  | 'Settings'

const API_BASE_URL = import.meta.env.VITE_API_URL ?? ''
const TRANSACTIONS_PAGE_SIZE = 10
const DASHBOARD_PAGE_SIZE = 100

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

function formatDate(value: string): string {
  return new Date(value).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function formatShortDate(value: string): string {
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

function App() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loadingAccounts, setLoadingAccounts] = useState(true)
  const [accountsError, setAccountsError] = useState<string | null>(null)

  const [transactions, setTransactions] = useState<Transfer[]>([])
  const [dashboardTransfers, setDashboardTransfers] = useState<Transfer[]>([])
  const [totalTransactions, setTotalTransactions] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [currentPage, setCurrentPage] = useState(0)
  const [loadingTransactions, setLoadingTransactions] = useState(true)
  const [transactionsError, setTransactionsError] = useState<string | null>(null)
  const [dashboardTransactionsError, setDashboardTransactionsError] =
    useState<string | null>(null)
  const [transactionSearch, setTransactionSearch] = useState('')

  const [activeSection, setActiveSection] = useState<Section>('Dashboard')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const [showCreateAccount, setShowCreateAccount] = useState(false)
  const [creatingAccount, setCreatingAccount] = useState(false)
  const [createAccountError, setCreateAccountError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const [accountNumber, setAccountNumber] = useState('')
  const [accountHolder, setAccountHolder] = useState('')
  const [initialBalance, setInitialBalance] = useState('0.00')

  const refreshAccounts = useCallback(async () => {
    setLoadingAccounts(true)
    setAccountsError(null)

    try {
      const response = await fetch(`${API_BASE_URL}/api/accounts`)

      if (!response.ok) {
        throw new Error(`Failed to load accounts: HTTP ${response.status}`)
      }

      const data: Account[] = await response.json()
      setAccounts(data)
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : 'An unexpected error occurred.'

      setAccountsError(message)
      throw error
    } finally {
      setLoadingAccounts(false)
    }
  }, [])

  const loadTransactions = useCallback(async (page: number) => {
    setLoadingTransactions(true)
    setTransactionsError(null)

    try {
      const params = new URLSearchParams({
        page: String(page),
        size: String(TRANSACTIONS_PAGE_SIZE),
        sort: 'createdAt,desc',
      })

      const response = await fetch(
        `${API_BASE_URL}/api/transfers?${params.toString()}`,
      )

      if (!response.ok) {
        throw new Error(`Failed to load transactions: HTTP ${response.status}`)
      }

      const data: TransferPage = await response.json()

      setTransactions(data.content ?? [])
      setTotalTransactions(data.totalElements ?? 0)
      setTotalPages(data.totalPages ?? 0)
      setCurrentPage(data.number ?? page)
    } catch (error) {
      setTransactionsError(
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred.',
      )
    } finally {
      setLoadingTransactions(false)
    }
  }, [])

  const loadDashboardTransfers = useCallback(async () => {
    setDashboardTransactionsError(null)

    try {
      const params = new URLSearchParams({
        page: '0',
        size: String(DASHBOARD_PAGE_SIZE),
        sort: 'createdAt,desc',
      })

      const response = await fetch(
        `${API_BASE_URL}/api/transfers?${params.toString()}`,
      )

      if (!response.ok) {
        throw new Error(`Failed to load dashboard transactions: HTTP ${response.status}`)
      }

      const data: TransferPage = await response.json()
      setDashboardTransfers(data.content ?? [])
    } catch (error) {
      setDashboardTransactionsError(
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred.',
      )
    }
  }, [])

  const refreshTransactionData = useCallback(async () => {
    await Promise.all([
      loadTransactions(0),
      loadDashboardTransfers(),
    ])
  }, [loadTransactions, loadDashboardTransfers])

  useEffect(() => {
    refreshAccounts().catch(() => undefined)
    refreshTransactionData()
  }, [refreshAccounts, refreshTransactionData])

  const totalBalance = useMemo(
    () => accounts.reduce((total, account) => total + account.balance, 0),
    [accounts],
  )

  const dashboardVolume = useMemo(
    () => dashboardTransfers.reduce(
      (total, transfer) => total + transfer.amount,
      0,
    ),
    [dashboardTransfers],
  )

  const outgoingVolume = useMemo(
    () => dashboardTransfers.reduce(
      (total, transfer) => total + transfer.amount,
      0,
    ),
    [dashboardTransfers],
  )

  const incomingVolume = outgoingVolume

  const dailyTransactions = useMemo(() => {
    const days: { label: string; date: string; total: number }[] = []

    for (let offset = 6; offset >= 0; offset--) {
      const date = new Date()
      date.setHours(0, 0, 0, 0)
      date.setDate(date.getDate() - offset)

      const nextDate = new Date(date)
      nextDate.setDate(nextDate.getDate() + 1)

      const total = dashboardTransfers
        .filter(transfer => {
          const createdAt = new Date(transfer.createdAt)
          return createdAt >= date && createdAt < nextDate
        })
        .reduce((sum, transfer) => sum + transfer.amount, 0)

      days.push({
        label: date.toLocaleDateString('en-US', { weekday: 'short' }),
        date: date.toISOString(),
        total,
      })
    }

    return days
  }, [dashboardTransfers])

  const maxDailyVolume = Math.max(
    ...dailyTransactions.map(day => day.total),
    1,
  )

  const filteredTransactions = useMemo(() => {
    const search = transactionSearch.trim().toLowerCase()

    if (!search) return transactions

    return transactions.filter(transfer => [
      transfer.sourceAccountNumber,
      transfer.sourceAccountHolder,
      transfer.destinationAccountNumber,
      transfer.destinationAccountHolder,
      transfer.id,
    ].some(value => value?.toLowerCase().includes(search)))
  }, [transactions, transactionSearch])

  async function handleCreateAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setCreatingAccount(true)
    setCreateAccountError(null)
    setSuccessMessage(null)

    const requestBody: CreateAccountRequest = {
      accountNumber: accountNumber.trim(),
      accountHolder: accountHolder.trim(),
      initialBalance: Number(initialBalance),
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/accounts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      })

      if (!response.ok) {
        let message = `Unable to create account: HTTP ${response.status}`

        try {
          const errorBody = await response.json()
          if (errorBody.message) {
            message = errorBody.message
          }
        } catch {
          // Keep the HTTP status message.
        }

        throw new Error(message)
      }

      const createdAccount: Account = await response.json()

      setAccounts(currentAccounts => [
        createdAccount,
        ...currentAccounts,
      ])

      setAccountNumber('')
      setAccountHolder('')
      setInitialBalance('0.00')
      setShowCreateAccount(false)
      setSuccessMessage('Account created successfully.')
    } catch (error) {
      setCreateAccountError(
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred.',
      )
    } finally {
      setCreatingAccount(false)
    }
  }

  function openCreateAccountModal() {
    setCreateAccountError(null)
    setSuccessMessage(null)
    setShowCreateAccount(true)
  }

  function closeCreateAccountModal() {
    if (creatingAccount) return

    setShowCreateAccount(false)
    setCreateAccountError(null)
  }

  function navigateTo(section: Section) {
    setActiveSection(section)
    setSuccessMessage(null)
    setMobileMenuOpen(false)
  }

  const navigationItems: {
    label: Section
    icon: ReactNode
  }[] = [
    { label: 'Dashboard', icon: <LayoutDashboard size={19} /> },
    { label: 'Accounts', icon: <Wallet size={19} /> },
    { label: 'Transfers', icon: <ArrowLeftRight size={19} /> },
    { label: 'Transactions', icon: <History size={19} /> },
  ]

  const pageDescriptions: Record<Section, string> = {
    Dashboard: "Welcome back! Here's your financial overview.",
    Accounts: 'Manage accounts registered in LedgerFlow.',
    Transfers: 'Move funds securely between accounts.',
    Transactions: 'Review financial activities.',
    Settings: 'Manage your platform preferences.',
  }

  function renderAccountsTable() {
    return (
      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-6">
          <div>
            <h3 className="text-lg font-bold">Accounts</h3>
            <p className="mt-1 text-sm text-slate-500">
              Accounts retrieved from the LedgerFlow API
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
              Live API data
            </span>

            <button
              onClick={openCreateAccountModal}
              className="flex min-h-11 items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Plus size={17} />
              New Account
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4">Account holder</th>
                <th className="px-6 py-4">Account number</th>
                <th className="px-6 py-4">Balance</th>
                <th className="px-6 py-4">Created at</th>
              </tr>
            </thead>

            <tbody>
              {loadingAccounts && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-sm text-slate-500">
                    Loading accounts...
                  </td>
                </tr>
              )}

              {accountsError && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-sm text-red-600">
                    {accountsError}
                  </td>
                </tr>
              )}

              {!loadingAccounts && !accountsError && accounts.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-sm text-slate-500">
                    No accounts registered yet.
                  </td>
                </tr>
              )}

              {!loadingAccounts && !accountsError && accounts.map(account => (
                <tr
                  key={account.id}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="px-6 py-4 text-sm font-semibold">
                    {account.accountHolder}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {account.accountNumber}
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold">
                    {formatCurrency(account.balance)}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {new Date(account.createdAt).toLocaleDateString('en-US')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    )
  }

  function renderTransactionCards(items: Transfer[]) {
    return (
      <div className="space-y-3 md:hidden">
        {items.map(transfer => (
          <article
            key={transfer.id}
            className="rounded-xl border border-slate-200 bg-white p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-slate-400">
                  {formatDate(transfer.createdAt)}
                </p>
                <p className="mt-1 break-all text-sm font-semibold text-slate-900">
                  {transfer.sourceAccountHolder}
                </p>
                <p className="text-xs text-slate-500">
                  Account {transfer.sourceAccountNumber}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-sm font-bold text-slate-900">
                  {formatCurrency(transfer.amount)}
                </p>
                <span className="mt-1 inline-block rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">
                  Transfer
                </span>
              </div>
            </div>

            <div className="my-3 flex items-center gap-2 border-y border-slate-100 py-3">
              <ArrowDownLeft size={16} className="shrink-0 text-blue-600" />
              <div className="min-w-0">
                <p className="break-words text-sm font-semibold text-slate-800">
                  {transfer.destinationAccountHolder}
                </p>
                <p className="text-xs text-slate-500">
                  Account {transfer.destinationAccountNumber}
                </p>
              </div>
            </div>

            <p className="break-all text-[11px] text-slate-400">
              ID: {transfer.id}
            </p>
          </article>
        ))}
      </div>
    )
  }

  function renderTransactionsTable(items: Transfer[]) {
    return (
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[850px] text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-4">Date</th>
              <th className="px-5 py-4">From</th>
              <th className="px-5 py-4">To</th>
              <th className="px-5 py-4 text-right">Amount</th>
              <th className="px-5 py-4">Transaction ID</th>
            </tr>
          </thead>

          <tbody>
            {items.map(transfer => (
              <tr
                key={transfer.id}
                className="border-t border-slate-100 hover:bg-slate-50"
              >
                <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-500">
                  {formatDate(transfer.createdAt)}
                </td>

                <td className="px-5 py-4">
                  <p className="text-sm font-semibold">
                    {transfer.sourceAccountHolder}
                  </p>
                  <p className="text-xs text-slate-500">
                    {transfer.sourceAccountNumber}
                  </p>
                </td>

                <td className="px-5 py-4">
                  <p className="text-sm font-semibold">
                    {transfer.destinationAccountHolder}
                  </p>
                  <p className="text-xs text-slate-500">
                    {transfer.destinationAccountNumber}
                  </p>
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-right text-sm font-bold">
                  {formatCurrency(transfer.amount)}
                </td>

                <td className="max-w-[180px] truncate px-5 py-4 text-xs text-slate-400">
                  {transfer.id}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  function renderTransactions() {
    return (
      <div className="min-w-0 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold">Transaction History</h3>
            <p className="mt-1 text-sm text-slate-500">
              All transfers recorded by LedgerFlow.
            </p>
          </div>

          <button
            onClick={() => {
              loadTransactions(currentPage)
              loadDashboardTransfers()
            }}
            disabled={loadingTransactions}
            className="flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loadingTransactions ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h4 className="font-bold">Transfers</h4>
              <p className="mt-1 text-xs text-slate-500">
                {totalTransactions} transaction(s) recorded
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={transactionSearch}
                onChange={event => setTransactionSearch(event.target.value)}
                placeholder="Search accounts or holders..."
                className="min-h-11 w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {loadingTransactions && (
            <div className="flex min-h-48 items-center justify-center gap-3 text-sm text-slate-500">
              <RefreshCw size={18} className="animate-spin" />
              Loading transactions...
            </div>
          )}

          {!loadingTransactions && transactionsError && (
            <div className="p-8 text-center">
              <p className="font-semibold text-red-600">
                Unable to load transactions
              </p>
              <p className="mt-2 break-words text-sm text-slate-500">
                {transactionsError}
              </p>
              <button
                onClick={() => loadTransactions(currentPage)}
                className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Try again
              </button>
            </div>
          )}

          {!loadingTransactions && !transactionsError && filteredTransactions.length === 0 && (
            <div className="flex min-h-48 flex-col items-center justify-center p-6 text-center">
              <History size={32} className="text-slate-300" />
              <p className="mt-3 font-semibold text-slate-700">
                {transactions.length === 0
                  ? 'No transactions yet'
                  : 'No matching transactions'}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {transactions.length === 0
                  ? 'Transfers will appear here after they are created.'
                  : 'Try another account number or holder name.'}
              </p>
            </div>
          )}

          {!loadingTransactions && !transactionsError && filteredTransactions.length > 0 && (
            <>
              {renderTransactionCards(filteredTransactions)}
              {renderTransactionsTable(filteredTransactions)}
            </>
          )}

          {!loadingTransactions && !transactionsError && totalTransactions > 0 && (
            <div className="flex flex-col gap-3 border-t border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-center text-xs text-slate-500 sm:text-left">
                Page {currentPage + 1} of {Math.max(totalPages, 1)}
                {' · '}
                {totalTransactions} total transactions
              </p>

              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => loadTransactions(currentPage - 1)}
                  disabled={currentPage <= 0 || loadingTransactions}
                  className="flex min-h-10 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <button
                  onClick={() => loadTransactions(currentPage + 1)}
                  disabled={currentPage + 1 >= totalPages || loadingTransactions}
                  className="flex min-h-10 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    )
  }

  function renderDashboard() {
    return (
      <div className="min-w-0 space-y-6 sm:space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold">Financial Overview</h3>
            <p className="mt-1 text-sm text-slate-500">
              Monitor your platform's performance.
            </p>
          </div>

          <ApiStatus
            loading={loadingAccounts || loadingTransactions}
            error={accountsError || dashboardTransactionsError}
          />
        </div>

        <section className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            title="Total Balance"
            value={
              loadingAccounts
                ? 'Loading...'
                : accountsError
                  ? 'Unavailable'
                  : formatCurrency(totalBalance)
            }
            description="Across registered accounts"
            icon={<Wallet size={21} />}
          />

          <MetricCard
            title="Total Accounts"
            value={
              loadingAccounts
                ? 'Loading...'
                : accountsError
                  ? 'Unavailable'
                  : String(accounts.length)
            }
            description="Registered accounts"
            icon={<Users size={21} />}
          />

          <MetricCard
            title="Transactions"
            value={
              loadingTransactions
                ? 'Loading...'
                : transactionsError
                  ? 'Unavailable'
                  : String(totalTransactions)
            }
            description="Total recorded transfers"
            icon={<ArrowLeftRight size={21} />}
          />

          <MetricCard
            title="Processed Volume"
            value={
              dashboardTransactionsError
                ? 'Unavailable'
                : formatCurrency(dashboardVolume)
            }
            description={`Latest ${DASHBOARD_PAGE_SIZE} transfers loaded`}
            icon={<Activity size={21} />}
          />
        </section>

        <section className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-3 sm:gap-6">
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 xl:col-span-2">
            <div className="mb-6">
              <h3 className="text-lg font-bold">Transaction Overview</h3>
              <p className="mt-1 text-sm text-slate-500">
                Transfer volume over the last seven days.
              </p>
            </div>

            {dashboardTransactionsError ? (
              <div className="flex min-h-48 items-center justify-center text-center text-sm text-red-600">
                {dashboardTransactionsError}
              </div>
            ) : dashboardTransfers.length === 0 ? (
              <div className="flex min-h-48 flex-col items-center justify-center rounded-xl bg-slate-50">
                <Activity size={32} className="text-slate-300" />
                <p className="mt-3 text-sm font-medium text-slate-500">
                  No transaction data available
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Create a transfer to see your activity.
                </p>
              </div>
            ) : (
              <div className="flex h-52 items-end justify-around gap-2 border-b border-slate-100 px-1 pt-4">
                {dailyTransactions.map(day => (
                  <div
                    key={day.date}
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                    title={`${day.label}: ${formatCurrency(day.total)}`}
                  >
                    <div className="flex h-full w-full items-end justify-center">
                      <div
                        className="w-full max-w-10 rounded-t-lg bg-blue-500 transition-all"
                        style={{
                          height: `${Math.max(
                            day.total > 0 ? (day.total / maxDailyVolume) * 100 : 0,
                            day.total > 0 ? 5 : 0,
                          )}%`,
                        }}
                      />
                    </div>
                    <span className="text-xs text-slate-500">
                      {day.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="min-w-0 rounded-2xl bg-slate-950 p-4 text-white sm:p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Cash Flow</h3>
              <ArrowLeftRight size={21} className="text-slate-400" />
            </div>

            <div className="mt-7 space-y-5">
              <div>
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <ArrowUpRight size={17} className="text-red-400" />
                  Outgoing transfers
                </div>
                <p className="mt-2 break-words text-xl font-bold sm:text-2xl">
                  {formatCurrency(outgoingVolume)}
                </p>
              </div>

              <div className="border-t border-slate-800 pt-5">
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <ArrowDownLeft size={17} className="text-green-400" />
                  Incoming transfers
                </div>
                <p className="mt-2 break-words text-xl font-bold sm:text-2xl">
                  {formatCurrency(incomingVolume)}
                </p>
              </div>

              <p className="border-t border-slate-800 pt-4 text-xs leading-relaxed text-slate-400">
                Based on the latest {DASHBOARD_PAGE_SIZE} transfers loaded.
                Each transfer is counted once in each direction.
              </p>
            </div>
          </div>
        </section>

        {renderAccountsTable()}

        <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-6">
            <div>
              <h3 className="text-lg font-bold">Recent Transactions</h3>
              <p className="mt-1 text-sm text-slate-500">
                Latest financial activities
              </p>
            </div>

            <button
              onClick={() => navigateTo('Transactions')}
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              View all
            </button>
          </div>

          {transactionsError ? (
            <p className="border-t border-slate-100 p-6 text-center text-sm text-red-600">
              {transactionsError}
            </p>
          ) : transactions.length === 0 && !loadingTransactions ? (
            <div className="flex flex-col items-center justify-center border-t border-slate-100 py-10">
              <History size={30} className="text-slate-300" />
              <p className="mt-3 text-sm font-medium text-slate-500">
                No transactions available
              </p>
              <p className="mt-1 text-xs text-slate-400">
                New transfers will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {transactions.slice(0, 5).map(transfer => (
                <div
                  key={transfer.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <ArrowLeftRight size={19} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {transfer.sourceAccountHolder}
                        {' → '}
                        {transfer.destinationAccountHolder}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {formatShortDate(transfer.createdAt)}
                      </p>
                    </div>
                  </div>

                  <p className="shrink-0 text-sm font-bold">
                    {formatCurrency(transfer.amount)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    )
  }

  function renderContent() {
    switch (activeSection) {
      case 'Dashboard':
        return renderDashboard()

      case 'Accounts':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold">Accounts</h3>
              <p className="mt-1 text-sm text-slate-500">
                View and create LedgerFlow accounts.
              </p>
            </div>
            <ApiStatus loading={loadingAccounts} error={accountsError} />
            {renderAccountsTable()}
          </div>
        )

      case 'Transfers':
        return (
          <Transfers
            accounts={accounts}
            apiBaseUrl={API_BASE_URL}
            onTransferSuccess={async () => {
              await Promise.all([
                refreshAccounts(),
                refreshTransactionData(),
              ])
            }}
          />
        )

      case 'Transactions':
        return renderTransactions()

      case 'Settings':
        return (
          <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 text-center sm:min-h-[420px] sm:p-8">
            <div className="rounded-2xl bg-blue-50 p-4 text-blue-600">
              <Settings size={32} />
            </div>
            <h3 className="mt-5 text-xl font-bold text-slate-900">
              Settings
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">
              Platform preferences will be available in a future version.
            </p>
          </div>
        )
    }
  }

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-slate-100 text-slate-900">
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="fixed inset-0 z-40 bg-slate-950/60 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside
        id="main-navigation"
        className={`fixed inset-y-0 left-0 z-50 flex min-h-screen w-72 shrink-0 flex-col bg-slate-950 text-white shadow-2xl transition-transform duration-300 md:static md:z-auto md:min-h-screen md:w-64 md:translate-x-0 md:shadow-none ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="border-b border-slate-800 p-5 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600">
                <Wallet size={22} />
              </div>
              <div className="min-w-0">
                <h1 className="text-xl font-bold">LedgerFlow</h1>
                <p className="text-xs text-slate-400">Financial Platform</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white md:hidden"
              aria-label="Close menu"
            >
              <X size={21} />
            </button>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-4">
          <p className="mb-3 px-3 text-xs uppercase tracking-wider text-slate-500">
            Workspace
          </p>

          <div className="space-y-2">
            {navigationItems.map(item => (
              <button
                key={item.label}
                onClick={() => navigateTo(item.label)}
                className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition ${
                  activeSection === item.label
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </div>

          <p className="mb-3 mt-10 px-3 text-xs uppercase tracking-wider text-slate-500">
            System
          </p>

          <button
            onClick={() => navigateTo('Settings')}
            className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition ${
              activeSection === 'Settings'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Settings size={19} />
            Settings
          </button>
        </nav>

        <div className="border-t border-slate-800 p-5">
          <p className="text-sm font-medium">LedgerFlow Demo</p>
          <p className="mt-1 text-xs text-slate-500">
            Development environment
          </p>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="flex min-w-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="shrink-0 rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 md:hidden"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="main-navigation"
            >
              <Menu size={21} />
            </button>

            <div className="min-w-0">
              <h2 className="truncate text-xl font-bold sm:text-2xl">
                {activeSection}
              </h2>
              <p className="mt-1 hidden text-sm text-slate-500 sm:block">
                {pageDescriptions[activeSection]}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-5">
            <div className="hidden items-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 lg:flex">
              <Search size={18} className="text-slate-400" />
              <input
                placeholder="Search..."
                className="w-36 bg-transparent text-sm outline-none"
              />
            </div>

            <div className="relative hidden rounded-lg p-2 text-slate-500 sm:block">
              <Bell size={21} />
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700 sm:h-10 sm:w-10">
                BD
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold">Administrator</p>
                <p className="text-xs text-slate-500">Admin account</p>
              </div>
            </div>
          </div>
        </header>

        <div className="min-w-0 space-y-6 p-4 sm:space-y-8 sm:p-6 lg:p-8">
          {successMessage && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800 sm:px-5">
              <span className="flex min-w-0 items-center gap-2">
                <CheckCircle2 size={18} className="shrink-0" />
                {successMessage}
              </span>

              <button
                onClick={() => setSuccessMessage(null)}
                className="shrink-0 rounded-lg p-1 hover:bg-green-100"
                aria-label="Dismiss message"
              >
                <X size={17} />
              </button>
            </div>
          )}

          {renderContent()}

          <p className="pb-4 text-center text-xs text-slate-400">
            LedgerFlow · Financial Transaction Management Platform
          </p>
        </div>
      </main>

      {showCreateAccount && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/60 p-2 sm:items-center sm:p-4"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              closeCreateAccountModal()
            }
          }}
        >
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
            <div className="mb-6 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Create Account
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Register a new account in LedgerFlow.
                </p>
              </div>

              <button
                onClick={closeCreateAccountModal}
                disabled={creatingAccount}
                className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateAccount} className="space-y-5">
              <div>
                <label
                  htmlFor="accountHolder"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Account holder
                </label>
                <input
                  id="accountHolder"
                  type="text"
                  required
                  maxLength={150}
                  value={accountHolder}
                  onChange={event => setAccountHolder(event.target.value)}
                  placeholder="Enter account holder name"
                  className="min-h-11 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="accountNumber"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Account number
                </label>
                <input
                  id="accountNumber"
                  type="text"
                  required
                  maxLength={50}
                  value={accountNumber}
                  onChange={event => setAccountNumber(event.target.value)}
                  placeholder="Enter a unique account number"
                  className="min-h-11 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="initialBalance"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Initial balance
                </label>
                <input
                  id="initialBalance"
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={initialBalance}
                  onChange={event => setInitialBalance(event.target.value)}
                  className="min-h-11 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                <p className="mt-2 text-xs text-slate-400">
                  Use a non-negative amount with up to two decimal places.
                </p>
              </div>

              {createAccountError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {createAccountError}
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeCreateAccountModal}
                  disabled={creatingAccount}
                  className="min-h-11 rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creatingAccount}
                  className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {creatingAccount ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function ApiStatus({
  loading,
  error,
}: {
  loading: boolean
  error: string | null
}) {
  return (
    <div
      className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${
        loading
          ? 'bg-amber-50 text-amber-700'
          : error
            ? 'bg-red-50 text-red-700'
            : 'bg-green-50 text-green-700'
      }`}
    >
      <Activity size={17} />
      {loading ? 'Connecting...' : error ? 'API Unavailable' : 'API Connected'}
    </div>
  )
}

function MetricCard({
  title,
  value,
  description,
  icon,
}: {
  title: string
  value: string
  description: string
  icon: ReactNode
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-500">{title}</p>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          {icon}
        </div>
      </div>

      <h3 className="mt-4 break-words text-xl font-bold sm:mt-5 sm:text-2xl">
        {value}
      </h3>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>
    </div>
  )
}

export default App
