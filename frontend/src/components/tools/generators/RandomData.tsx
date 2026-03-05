import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import Input from '../../ui/Input'
import { useApi } from '../../../hooks/useApi'
import { Download } from 'lucide-react'
import toast from 'react-hot-toast'

interface Person { firstName: string; lastName: string; email: string; phone: string; address: string; age: number }

export default function RandomData() {
  const [count, setCount] = useState('10')
  const [records, setRecords] = useState<Person[]>([])
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    setLoading(true)
    const res = await api.post<{ records: Person[] }>('/generators/random-data', { count: parseInt(count) })
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Failed'); return }
    setRecords(res.data!.records)
  }

  const downloadCSV = () => {
    const headers = ['firstName', 'lastName', 'email', 'phone', 'address', 'age']
    const csv = [headers.join(','), ...records.map(r => headers.map(h => `"${r[h as keyof Person]}"`).join(','))].join('\n')
    const a = document.createElement('a')
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)
    a.download = 'random-data.csv'; a.click()
  }

  return (
    <div className="max-w-4xl space-y-4">
      <ToolHeader title="Random Data Generator" description="Generate fake names, emails, phones, and addresses." />
      <div className="flex items-end gap-3">
        <div className="w-32">
          <Input label="Count (max 1000)" type="number" value={count} onChange={e => setCount(e.target.value)} min={1} max={1000} />
        </div>
        <Button onClick={run} loading={loading}>Generate</Button>
        {records.length > 0 && <Button onClick={downloadCSV} variant="secondary"><Download size={14} /> Export CSV</Button>}
      </div>

      {records.length > 0 && (
        <div className="rounded-lg border border-border overflow-hidden animate-fade-in">
          <div className="px-4 py-2 bg-surface border-b border-border text-xs font-mono text-muted">{records.length} records</div>
          <div className="overflow-auto max-h-96">
            <table className="w-full text-xs font-mono">
              <thead className="sticky top-0 bg-surface">
                <tr>{['Name', 'Email', 'Phone', 'Age', 'Address'].map(h => (
                  <th key={h} className="px-3 py-2 text-left text-muted">{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {records.map((r, i) => (
                  <tr key={i} className="border-t border-border/50 hover:bg-white/5">
                    <td className="px-3 py-1.5 text-cyan">{r.firstName} {r.lastName}</td>
                    <td className="px-3 py-1.5 text-primary">{r.email}</td>
                    <td className="px-3 py-1.5 text-muted">{r.phone}</td>
                    <td className="px-3 py-1.5 text-muted">{r.age}</td>
                    <td className="px-3 py-1.5 text-muted truncate max-w-xs">{r.address}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
