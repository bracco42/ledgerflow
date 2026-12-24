
import { useState, type FormEvent } from 'react'
import {
  ArrowDownUp,
  AlertCircle,
  CheckCircle2
} from 'lucide-react'

interface Account {
  id: string
  accountNumber: string
  accountHolder: string
  balance: number
  createdAt: string
}

interface TransfersProps {
  accounts: Account[]
  apiBaseUrl: string
  onTransferSuccess: () => Promise<void>
}

export default function Transfers({
  accounts,
  apiBaseUrl,
  onTransferSuccess,
}: TransfersProps) {
  const [sourceAccountId, setSourceAccountId] = useState('')
  const [destinationAccountId, setDestinationAccountId] = useState('')
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const sourceAccount = accounts.find(
    account => account.id === sourceAccountId,
  )

  const destinationAccount = accounts.find(
    account => account.id === destinationAccountId,
  )

  async function handleTransfer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (!sourceAccountId || !destinationAccountId) {
      setError('Please select both accounts.')
      return
    }

    if (sourceAccountId === destinationAccountId) {
      setError('Source and destination accounts must be different.')
      return
    }

    if (!/^\d+(\.\d{1,2})?$/.test(amount)) {
      setError('Enter a valid amount with up to two decimal places.')
      return
    }

    const transferAmount = Number(amount)

    if (!Number.isFinite(transferAmount) || transferAmount <= 0) {
      setError('Transfer amount must be greater than zero.')
      return
    }

    if (!sourceAccount || transferAmount > sourceAccount.balance) {
      setError('Insufficient funds.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`${apiBaseUrl}/api/transfers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sourceAccountId,
          destinationAccountId,
          amount: transferAmount,
        }),
      })

      if (!response.ok) {
        let message = `Unable to complete transfer: HTTP ${response.status}`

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

      setSuccess('Transfer completed successfully!')
      setSourceAccountId('')
      setDestinationAccountId('')
      setAmount('')

      try {
        await onTransferSuccess()
      } catch {
        setSuccess(
          'Transfer completed, but account balances could not be refreshed. Reload the page.',
        )
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Transfers</h2>
        <p className="mt-1 text-sm text-slate-500">
          Move funds securely between LedgerFlow accounts.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <ArrowDownUp size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold">New Transfer</h3>
              <p className="text-sm text-slate-500">
                Select the accounts and enter the amount.
              </p>
            </div>
          </div>

          <form onSubmit={handleTransfer} className="space-y-5">
            <div>
              <label
                htmlFor="sourceAccount"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                From account
              </label>
              <select
                id="sourceAccount"
                value={sourceAccountId}
                onChange={event => setSourceAccountId(event.target.value)}
                required
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">Select source account</option>
                {accounts.map(account => (
                  <option key={account.id} value={account.id}>
                    {account.accountHolder} — {account.accountNumber}
                  </option>
                ))}
              </select>

              {sourceAccount && (
                <p className="mt-2 text-xs text-slate-500">
                  Available balance: {sourceAccount.balance.toFixed(2)}
                </p>
              )}
            </div>

            <div className="flex justify-center">
              <div className="rounded-full bg-slate-100 p-2 text-slate-500">
                <ArrowDownUp size={18} />
              </div>
            </div>

            <div>
              <label
                htmlFor="destinationAccount"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                To account
              </label>
              <select
                id="destinationAccount"
                value={destinationAccountId}
                onChange={event =>
                  setDestinationAccountId(event.target.value)
                }
                required
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">Select destination account</option>
                {accounts
                  .filter(account => account.id !== sourceAccountId)
                  .map(account => (
                    <option key={account.id} value={account.id}>
                      {account.accountHolder} — {account.accountNumber}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="transferAmount"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Transfer amount
              </label>
              <input
                id="transferAmount"
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={event => setAmount(event.target.value)}
                required
                placeholder="0.00"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <AlertCircle size={19} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || accounts.length < 2}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ArrowDownUp size={18} />
              {loading ? 'Processing transfer...' : 'Submit Transfer'}
            </button>

            {accounts.length < 2 && (
              <p className="text-center text-sm text-amber-700">
                At least two accounts are required to make a transfer.
              </p>
            )}
          </form>
        </section>

        <aside className="h-fit rounded-2xl bg-slate-950 p-6 text-white">
          <h3 className="font-semibold">Transfer Summary</h3>
          <p className="mt-1 text-sm text-slate-400">
            Review the operation before submitting.
          </p>

          <div className="my-6 space-y-5">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Source
              </p>
              <p className="mt-1 font-medium">
                {sourceAccount?.accountHolder ?? 'Not selected'}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Destination
              </p>
              <p className="mt-1 font-medium">
                {destinationAccount?.accountHolder ?? 'Not selected'}
              </p>
            </div>

            <div className="border-t border-slate-800 pt-5">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Amount
              </p>
              <p className="mt-1 text-2xl font-bold">
                {amount ? Number(amount).toFixed(2) : '0.00'}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-slate-900 p-4">
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <CheckCircle2 size={17} className="text-green-400" />
              Server-side balance validation
            </div>
            <div className="mt-3 flex items-center gap-2 text-sm text-slate-300">
              <CheckCircle2 size={17} className="text-green-400" />
              Atomic database transaction
            </div>
            <div className="mt-3 flex items-center gap-2 text-sm text-slate-300">
              <CheckCircle2 size={17} className="text-green-400" />
              Account locking
            </div>
          </div>

          <p className="mt-5 text-xs leading-relaxed text-slate-500">
            The backend is responsible for validating and executing the
            transfer. The frontend never changes account balances directly.
          </p>
        </aside>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="font-semibold text-slate-800">How transfers work</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Every transfer is processed by the LedgerFlow API. The source
          account is debited and the destination account is credited within
          a single database transaction. If an operation fails, the backend
          rolls back the transaction.
        </p>
      </div>
    </div>
  )
}
