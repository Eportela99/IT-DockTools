import { useState } from 'react'
import { ToolHeader } from '../../ui/Badge'
import Button from '../../ui/Button'
import Input, { TextArea } from '../../ui/Input'
import Terminal from '../../ui/Terminal'
import { useApi } from '../../../hooks/useApi'
import toast from 'react-hot-toast'

export default function TextEncryptor() {
  const [text, setText] = useState('')
  const [key, setKey] = useState('')
  const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt')
  const [output, setOutput] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const api = useApi()

  const run = async () => {
    if (!text || !key) { toast.error('Enter text and key'); return }
    setLoading(true)
    setOutput(null)
    const path = mode === 'encrypt' ? '/crypto/encrypt' : '/crypto/decrypt'
    const body = mode === 'encrypt' ? { text, key } : { ciphertext: text, key }
    const res = await api.post<Record<string, string>>(path, body)
    setLoading(false)
    if (!res.success) { toast.error(res.error || 'Failed'); setOutput('Error: ' + res.error); return }
    const data = res.data!
    setOutput(data.ciphertext || data.plaintext || JSON.stringify(data))
  }

  return (
    <div className="max-w-2xl space-y-4">
      <ToolHeader title="Text Encryptor / Decryptor" description="AES-256-GCM symmetric encryption." />

      <div className="flex gap-2">
        {(['encrypt', 'decrypt'] as const).map(m => (
          <button key={m} onClick={() => { setMode(m); setOutput(null) }}
            className={`px-4 py-1.5 rounded border font-mono text-xs capitalize transition-all ${
              mode === m ? 'border-green bg-green/10 text-green' : 'border-border text-muted hover:border-muted hover:text-primary'
            }`}>
            {m}
          </button>
        ))}
      </div>

      <TextArea
        label={mode === 'encrypt' ? 'Plaintext' : 'Ciphertext (base64)'}
        value={text}
        onChange={e => setText(e.target.value)}
        rows={4}
        placeholder={mode === 'encrypt' ? 'Text to encrypt...' : 'Paste base64 ciphertext...'}
      />
      <Input label="Encryption Key" value={key} onChange={e => setKey(e.target.value)} placeholder="Any string (used to derive 256-bit key)" type="password" />
      <Button onClick={run} loading={loading}>{mode === 'encrypt' ? 'Encrypt' : 'Decrypt'}</Button>
      <Terminal
        output={output}
        loading={loading}
        label={mode === 'encrypt' ? 'CIPHERTEXT (base64)' : 'PLAINTEXT'}
        downloadFilename={mode === 'encrypt' ? 'encrypted.txt' : 'decrypted.txt'}
      />
    </div>
  )
}
