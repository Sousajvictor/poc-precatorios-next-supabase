'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

type Precatorio = {
  id: string
  numero_processo: string
  tribunal: string
  valor: string
  status: string
}

export default function Dashboard() {
  const [precatorios, setPrecatorios] = useState<Precatorio[]>([])
  const [numeroProcesso, setNumeroProcesso] = useState('')
  const [tribunal, setTribunal] = useState('')
  const [valor, setValor] = useState('')
  const [loading, setLoading] = useState(false)

  const [editandoId, setEditandoId] = useState<string | null>(null)
  const [editNumero, setEditNumero] = useState('')
  const [editTribunal, setEditTribunal] = useState('')
  const [editValor, setEditValor] = useState('')

  const router = useRouter()

  async function fetchPrecatorios() {
    const { data: userData } = await supabase.auth.getUser()

    if (!userData.user) {
      router.push('/login')
      return
    }

    const { data, error } = await supabase
      .from('precatorios')
      .select('*')
      .eq('user_id', userData.user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error(error)
      return
    }

    if (data) setPrecatorios(data)
  }

  useEffect(() => {
    fetchPrecatorios()
  }, [])

  async function criarPrecatorio() {
    setLoading(true)

    const { data: userData } = await supabase.auth.getUser()
    if (!userData.user) return

    const { error } = await supabase.from('precatorios').insert([
      {
        user_id: userData.user.id,
        numero_processo: numeroProcesso,
        tribunal,
        valor,
        status: 'pendente',
      },
    ])

    setLoading(false)

    if (error) {
      alert('Erro ao salvar')
      return
    }

    setNumeroProcesso('')
    setTribunal('')
    setValor('')

    fetchPrecatorios()
  }

  async function excluirPrecatorio(id: string) {
    const confirmar = confirm('Tem certeza que deja excluir esse registro?')

    if (!confirmar) return

    const { error } = await supabase
      .from('precatorios')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Erro ao excluir:', error)
      alert('Erro ao excluir')
      return
    }

    fetchPrecatorios()
  }

  function iniciarEdicao(p: Precatorio) {
    setEditandoId(p.id)
    setEditNumero(p.numero_processo)
    setEditTribunal(p.tribunal)
    setEditValor(p.valor)
  }

  async function salvarEdicao(id: string) {
    const { error } = await supabase
      .from('precatorios')
      .update({
        numero_processo: editNumero,
        tribunal: editTribunal,
        valor: editValor,
      })
      .eq('id', id)

    if (error) {
      alert('Erro ao atualizar')
      return
    }

    setEditandoId(null)
    fetchPrecatorios()
  }

  async function logout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center px-4 py-10">
      <div className="w-full max-w-4xl">

        {/* Cabeçalho */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold">Dashboard de Precatórios</h1>
          <button
            onClick={logout}
            className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
          >
            Sair
          </button>
        </div>

        {/* Formulário */}
        <div className="bg-white p-6 rounded-xl shadow-md mb-8">
          <h2 className="text-lg font-semibold mb-4">Cadastrar Novo Precatório</h2>

          <div className="grid md:grid-cols-3 gap-4">
            <input
              placeholder="Número do Processo"
              value={numeroProcesso}
              onChange={e => setNumeroProcesso(e.target.value)}
              className="border rounded-lg px-4 py-2 w-full focus:ring-2 focus:ring-blue-500 outline-none"
            />

            <input
              placeholder="Tribunal"
              value={tribunal}
              onChange={e => setTribunal(e.target.value)}
              className="border rounded-lg px-4 py-2 w-full focus:ring-2 focus:ring-blue-500 outline-none"
            />

            <input
              type="number"
              placeholder="Valor"
              value={valor}
              onChange={e => setValor(e.target.value)}
              className="border rounded-lg px-4 py-2 w-full focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <button
            onClick={criarPrecatorio}
            disabled={loading}
            className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
          >
            {loading ? 'Salvando...' : 'Salvar Precatório'}
          </button>
        </div>

        {/* Lista */}
        <div className="bg-white p-6 rounded-xl shadow-md">
          <h2 className="text-lg font-semibold mb-4">Meus Registros</h2>

          {precatorios.length === 0 ? (
            <p className="text-gray-500">Nenhum precatório cadastrado.</p>
          ) : (
            <div className="space-y-4">
              {precatorios.map((p) => (
                <div key={p.id} className="border rounded-lg p-4">

                  {editandoId === p.id ? (
                    <div className="space-y-3">
                      <input
                        value={editNumero}
                        onChange={e => setEditNumero(e.target.value)}
                        className="border rounded px-3 py-2 w-full"
                      />
                      <input
                        value={editTribunal}
                        onChange={e => setEditTribunal(e.target.value)}
                        className="border rounded px-3 py-2 w-full"
                      />
                      <input
                        value={editValor}
                        onChange={e => setEditValor(e.target.value)}
                        className="border rounded px-3 py-2 w-full"
                      />

                      <div className="flex gap-3">
                        <button
                          onClick={() => salvarEdicao(p.id)}
                          className="bg-green-600 text-white px-4 py-2 rounded"
                        >
                          Salvar
                        </button>
                        <button
                          onClick={() => setEditandoId(null)}
                          className="bg-gray-400 text-white px-4 py-2 rounded"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col md:flex-row md:justify-between md:items-center">

                      <div>
                        <p className="font-semibold">{p.numero_processo}</p>
                        <p className="text-sm text-gray-600">{p.tribunal}</p>
                        <p className="text-blue-600 font-bold">
                          R$ {Number(p.valor).toLocaleString('pt-BR')}
                        </p>
                        <p className="text-sm text-gray-500">{p.status}</p>
                      </div>

                      <div className="flex gap-3 mt-3 md:mt-0">
                        <button
                          onClick={() => iniciarEdicao(p)}
                          className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => excluirPrecatorio(p.id)}
                          className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                        >
                          Excluir
                        </button>
                      </div>

                    </div>
                  )}

                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}