
import { useEffect, useMemo, useState } from 'react'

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
} from 'lucide-react'

type Account = {
  id: string
  accountNumber: string
  accountHolder: string
  balance: number
  createdAt: string
}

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

  useEffect(() => {
    async function fetchAccounts() {
      try {
        setLoadingAccounts(true)
        setAccountsError(null)

        const response = await fetch(`${API_BASE_URL}/api/accounts`)

        if (!response.ok) {
          throw new Error(`Failed to load accounts: HTTP ${response.status}`)
        }

        const data: Account[] = await response.json()
        setAccounts(data)
      } catch (error) {
        setAccountsError(
          error instanceof Error
            ? error.message
            : 'An unexpected error occurred.',
        )
      } finally {
        setLoadingAccounts(false)
      }
    }

    fetchAccounts()
  }, [])

  const totalBalance = useMemo(
    () => accounts.reduce((total, account) => total + account.balance, 0),
    [accounts],
  )

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-900">

      {/* Sidebar */}
      <aside className="flex min-h-screen w-64 flex-col bg-slate-950 text-white">

        <div className="border-b border-slate-800 p-7">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600">
              <Wallet size={22} />
            </div>

            <div>
              <h1 className="text-xl font-bold">LedgerFlow</h1>
              <p className="text-xs text-slate-400">
                Financial Platform
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4">
          <p className="mb-3 px-3 text-xs uppercase tracking-wider text-slate-500">
            Workspace
          </p>

          <div className="space-y-2">
            <a className="flex items-center gap-3 rounded-xl bg-blue-600 px-4 py-3 text-white">
              <LayoutDashboard size={19} />
              Dashboard
            </a>

            <a className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-400 hover:bg-slate-800 hover:text-white">
              <Wallet size={19} />
              Accounts
            </a>

            <a className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-400 hover:bg-slate-800 hover:text-white">
              <ArrowLeftRight size={19} />
              Transfers
            </a>

            <a className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-400 hover:bg-slate-800 hover:text-white">
              <History size={19} />
              Transactions
            </a>
          </div>

          <p className="mb-3 mt-10 px-3 text-xs uppercase tracking-wider text-slate-500">
            System
          </p>

          <a className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-400 hover:bg-slate-800 hover:text-white">
            <Settings size={19} />
            Settings
          </a>
        </nav>

        <div className="border-t border-slate-800 p-5">
          <p className="text-sm font-medium">LedgerFlow Demo</p>
          <p className="mt-1 text-xs text-slate-500">
            Development environment
          </p>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-w-0 flex-1">

        {/* Header */}
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-8 py-5">
          <div>
            <h2 className="text-2xl font-bold">Dashboard</h2>
            <p className="mt-1 text-sm text-slate-500">
              Welcome back! Here&apos;s your financial overview.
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

          {/* Page title */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold">Financial Overview</h3>
              <p className="mt-1 text-sm text-slate-500">
                Monitor your platform&apos;s performance.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-green-50 px-4 py-2.5 text-sm font-semibold text-green-700">
              <Activity size={17} />
              API Connected
            </div>
          </div>

          {/* Metrics */}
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

          {/* Transaction overview and cash flow */}
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">

            <div className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
              <div className="mb-8">
                <h3 className="text-lg font-bold">
                  Transaction Overview
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Transaction analytics will be available when the transaction API is implemented.
                </p>
              </div>

              <div className="flex h-48 flex-col items-center justify-center rounded-xl bg-slate-50">
                <Activity size={32} className="text-slate-300" />

                <p className="mt-3 text-sm font-medium text-slate-500">
                  No transaction data available
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Awaiting transaction service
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
                  Awaiting transaction processing
                </p>
              </div>
            </div>

          </section>

          {/* Accounts */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

            <div className="flex items-center justify-between p-6">
              <div>
                <h3 className="text-lg font-bold">Recent Accounts</h3>

                <p className="mt-1 text-sm text-slate-500">
                  Accounts retrieved from the LedgerFlow API
                </p>
              </div>

              <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                Live API data
              </span>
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
                      <td
                        colSpan={4}
                        className="px-6 py-8 text-center text-sm text-slate-500"
                      >
                        Loading accounts...
                      </td>
                    </tr>
                  )}

                  {accountsError && (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-6 py-8 text-center text-sm text-red-600"
                      >
                        {accountsError}
                      </td>
                    </tr>
                  )}

                  {!loadingAccounts &&
                    !accountsError &&
                    accounts.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-6 py-8 text-center text-sm text-slate-500"
                        >
                          No accounts registered yet.
                        </td>
                      </tr>
                    )}

                  {!loadingAccounts &&
                    !accountsError &&
                    accounts.map((account) => (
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

          {/* Transactions */}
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
                Transaction API is not implemented yet.
              </p>
            </div>

          </section>

          <p className="pb-4 text-center text-xs text-slate-400">
            LedgerFlow · Financial Transaction Management Platform
          </p>

        </div>
      </main>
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
  icon: React.ReactNode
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

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>
    </div>
  )
}

export default App
