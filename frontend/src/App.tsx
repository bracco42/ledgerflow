
import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'

import {
  LayoutDashboard,
  Wallet,
  ArrowLeftRight,
  History,
  Settings,
  Search,
  Bell,
  MoreHorizontal,
  Users,
  Activity,
  Plus,
  X,
  CheckCircle2,
  Construction,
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

type Section = 'Dashboard' | 'Accounts' | 'Transfers' | 'Transactions' | 'Settings'

const API_BASE_URL = import.meta.env.VITE_API_URL ?? ''

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

function App() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loadingAccounts, setLoadingAccounts] = useState(true)
  const [accountsError, setAccountsError] = useState<string | null>(null)

  const [activeSection, setActiveSection] = useState<Section>('Dashboard')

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

  useEffect(() => {
    refreshAccounts().catch(() => undefined)
  }, [refreshAccounts])

  const totalBalance = useMemo(
    () => accounts.reduce((total, account) => total + account.balance, 0),
    [accounts],
  )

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
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <h3 className="text-lg font-bold">Recent Accounts</h3>
            <p className="mt-1 text-sm text-slate-500">
              Accounts retrieved from the LedgerFlow API
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
              Live API data
            </span>

            <button
              onClick={openCreateAccountModal}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Plus size={17} />
              New Account
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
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

  function renderDashboard() {
    return (
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold">Financial Overview</h3>
            <p className="mt-1 text-sm text-slate-500">
              Monitor your platform's performance.
            </p>
          </div>

          <ApiStatus
            loading={loadingAccounts}
            error={accountsError}
          />
        </div>

        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            title="Total Balance"
            value={
              loadingAccounts
                ? 'Loading...'
                : accountsError
                  ? 'Unavailable'
                  : formatCurrency(totalBalance)
            }
            description="Calculated from registered accounts"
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
            value="—"
            description="Not implemented yet"
            icon={<ArrowLeftRight size={21} />}
          />

          <MetricCard
            title="Processed Volume"
            value="—"
            description="Not implemented yet"
            icon={<Activity size={21} />}
          />
        </section>

        <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
            <div className="mb-8">
              <h3 className="text-lg font-bold">Transaction Overview</h3>
              <p className="mt-1 text-sm text-slate-500">
                Transaction analytics will be available when transaction reporting is implemented.
              </p>
            </div>

            <div className="flex h-48 flex-col items-center justify-center rounded-xl bg-slate-50">
              <Activity size={32} className="text-slate-300" />
              <p className="mt-3 text-sm font-medium text-slate-500">
                No transaction data available
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Awaiting transaction reporting
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-950 p-6 text-white">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Cash Flow</h3>
              <MoreHorizontal size={21} className="text-slate-400" />
            </div>

            <div className="mt-10 flex h-36 flex-col items-center justify-center">
              <ArrowLeftRight size={30} className="text-slate-500" />
              <p className="mt-4 text-sm font-medium text-slate-300">
                No cash flow data
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Awaiting transaction reporting
              </p>
            </div>
          </div>
        </section>

        {renderAccountsTable()}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="p-6">
            <h3 className="text-lg font-bold">Recent Transactions</h3>
            <p className="mt-1 text-sm text-slate-500">
              Latest financial activities
            </p>
          </div>

          <div className="flex flex-col items-center justify-center border-t border-slate-100 py-10">
            <History size={30} className="text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-500">
              No transactions available
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Transaction history view is not implemented yet.
            </p>
          </div>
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
            onTransferSuccess={refreshAccounts}
          />
        )

      case 'Transactions':
      case 'Settings':
        return (
          <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <div className="rounded-2xl bg-amber-50 p-4 text-amber-600">
              <Construction size={32} />
            </div>
            <h3 className="mt-5 text-xl font-bold text-slate-900">
              {activeSection} is under development
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">
              This feature is not available yet. We are working on it and will
              make it available in a future version of LedgerFlow.
            </p>
            <button
              onClick={() => setActiveSection('Dashboard')}
              className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Back to Dashboard
            </button>
          </div>
        )
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-900">
      <aside className="flex min-h-screen w-64 shrink-0 flex-col bg-slate-950 text-white">
        <div className="border-b border-slate-800 p-7">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
              <Wallet size={22} />
            </div>
            <div>
              <h1 className="text-xl font-bold">LedgerFlow</h1>
              <p className="text-xs text-slate-400">Financial Platform</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4">
          <p className="mb-3 px-3 text-xs uppercase tracking-wider text-slate-500">
            Workspace
          </p>

          <div className="space-y-2">
            {navigationItems.map(item => (
              <button
                key={item.label}
                onClick={() => {
                  setActiveSection(item.label)
                  setSuccessMessage(null)
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition ${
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
            onClick={() => setActiveSection('Settings')}
            className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition ${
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
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-8 py-5">
          <div>
            <h2 className="text-2xl font-bold">{activeSection}</h2>
            <p className="mt-1 text-sm text-slate-500">
              {pageDescriptions[activeSection]}
            </p>
          </div>

          <div className="flex items-center gap-5">
            <div className="hidden items-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 md:flex">
              <Search size={18} className="text-slate-400" />
              <input
                placeholder="Search..."
                className="w-36 bg-transparent text-sm outline-none"
              />
            </div>

            <div className="relative rounded-lg p-2 text-slate-500">
              <Bell size={21} />
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                BD
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold">Administrator</p>
                <p className="text-xs text-slate-500">Admin account</p>
              </div>
            </div>
          </div>
        </header>

        <div className="space-y-8 p-8">
          {successMessage && (
            <div className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-5 py-3 text-sm text-green-800">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={18} />
                {successMessage}
              </span>
              <button
                onClick={() => setSuccessMessage(null)}
                className="rounded-lg p-1 hover:bg-green-100"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              closeCreateAccountModal()
            }
          }}
        >
          <div className="w-full max-w-lg rounded-2xl bg-white p-7 shadow-2xl">
            <div className="mb-6 flex items-start justify-between">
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
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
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
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={closeCreateAccountModal}
                  disabled={creatingAccount}
                  className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creatingAccount}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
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
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{title}</p>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          {icon}
        </div>
      </div>
      <h3 className="mt-5 text-2xl font-bold">{value}</h3>
      <p className="mt-2 text-xs text-slate-500">{description}</p>
    </div>
  )
}

export default App
