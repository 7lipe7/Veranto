import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { User, LogOut } from 'lucide-react'
import './Profile.css'

export function Profile() {
  const { user, signOut, loading } = useAuthStore()
  const navigate = useNavigate()

  const [editMode, setEditMode] = useState(false)
  const [editName, setEditName] = useState(user?.name ?? '')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    try {
      const supabaseClient = (window as any).supabase
      if (!supabaseClient?.auth?.updateUser) {
        throw new Error('Cliente Supabase não disponível.')
      }
      const { data, error: err } = await supabaseClient.auth.updateUser({
        data: { name: editName },
      })
      if (err) throw err
      // Atualiza a store localmente
      const store = useAuthStore.getState()
      if (store.setUser && data?.user) {
        store.setUser({
          id: data.user.id,
          email: data.user.email ?? null,
          name: data.user.user_metadata?.name ?? null,
        })
      }
      setEditName(data.user.user_metadata?.name ?? editName)
      setEditMode(false)
      setSuccess('Nome atualizado com sucesso.')
    } catch (err: any) {
      setError(err.message || 'Erro ao atualizar perfil.')
    }
  }

  if (loading) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: '#6b6375' }}>
        Carregando perfil…
      </div>
    )
  }

  if (!user) {
    return (
      <div style={{ padding: 40, textAlign: 'center' }}>
        <p>Usuário não autenticado.</p>
        <button onClick={() => navigate('/login')} style={{ marginTop: 12, padding: '8px 16px' }}>Entrar</button>
      </div>
    )
  }

  return (
    <div className="profile__container">
      <div className="profile__header">
        <h1 className="profile__title">Perfil</h1>
      </div>

      <div className="profile__card">
        <div className="profile__avatar">
          <User size={64} strokeWidth={2} />
        </div>
        <div className="profile__dados">
          <div className="profile__campo">
            <span className="profile__label">Nome</span>
            {editMode ? (
              <input
                className="profile__input"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                autoFocus
              />
            ) : (
              <span className="profile__valor">{editName || 'Não informado'}</span>
            )}
          </div>
          <div className="profile__campo">
            <span className="profile__label">E-mail</span>
            <span className="profile__valor">{user.email ?? 'Não informado'}</span>
          </div>
          <div className="profile__campo">
            <span className="profile__label">ID da conta</span>
            <span className="profile__valor perfil__valor--id">{user.id}</span>
          </div>
          <div className="profile__campo">
            <span className="profile__label">Tipo de conta</span>
            <span className="profile__valor">Usuário doméstico</span>
          </div>
        </div>
      </div>

      {editMode && (
        <form onSubmit={handleSave} className="profile__form-actions">
          <button type="submit" className="profile__botao--salvar">Salvar</button>
          <button type="button" onClick={() => { setEditName(user.name ?? ''); setEditMode(false) }} className="profile__botao--cancelar">Cancelar</button>
          {error && <div className="profile__erro">{error}</div>}
          {success && <div className="profile__sucesso">{success}</div>}
        </form>
      )}

      <div className="profile__acoes">
        <button className="profile__botao profile__botao--editar" onClick={() => setEditMode(true)}>
          <User size={18} /> Editar perfil
        </button>
      </div>

      <div className="profile__sessao">
        <button
          className="profile__botao profile__botao--sair"
          onClick={async () => {
            await signOut()
            navigate('/login', { replace: true })
          }}
        >
          <LogOut size={18} /> Encerrar sessão
        </button>
      </div>
    </div>
  )
}