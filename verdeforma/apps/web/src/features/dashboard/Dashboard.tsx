import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useProjectsStore } from '@/store/projectsStore'
import { Plus, Search, RefreshCw, Image as ImageIcon, ChevronDown, ChevronUp } from 'lucide-react'
import { ProjectCard } from './ProjectCard'
import './Dashboard.css'

export function Dashboard() {
    const { user, signOut } = useAuthStore()
    const {
        sync,
        loadProjects,
        setFilters,
        syncPending,
        getVisible,
    } = useProjectsStore()
    const navigate = useNavigate()
    const [search, setSearch] = useState('')
    const [sortBy, setSortBy] = useState<'date' | 'name'>('date')
    const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

    useEffect(() => {
        loadProjects()
    }, [loadProjects])

    useEffect(() => {
        setFilters({ search, sortBy, sortDir })
    }, [search, sortBy, sortDir, setFilters])

    const visible = getVisible()

    return (
        <div className="dashboard__container">
            <header className="dashboard__header">
                <div className="dashboard__brand">
                    <span className="dashboard__logo">VerdeForma</span>
                    {user && (
                        <span className="dashboard__user-email">{user.email}</span>
                    )}
                </div>
                <div className="dashboard__actions">
                    <button
                        onClick={syncPending}
                        disabled={sync.pending}
                        className={`dashboard__sync-button ${sync.pending ? 'dashboard__sync-button--pending' : 'dashboard__sync-button--synced'}`}
                    >
                        <RefreshCw style={{ width: 14, height: 14 }} />
                        {sync.pending ? 'Sincronizando…' : 'Sincronizar'}
                    </button>
                    <button
                        onClick={() => navigate('/projects/new')}
                        className="dashboard__new-project-button"
                    >
                        <Plus width={18} height={18} />
                        Novo projeto
                    </button>
                </div>
            </header>

            <div className="dashboard__filters">
                <div className="dashboard__search-wrapper">
                    <Search className="dashboard__search-icon" />
                    <input
                        className="dashboard__search-input"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Pesquisar projetos"
                    />
                </div>
                <div className="dashboard__sort-group">
                    <select
                        className="dashboard__sort-select"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as 'date' | 'name')}
                    >
                        <option value="date">Mais recentes</option>
                        <option value="name">Nome A-Z</option>
                    </select>
                    <button
                        onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
                        aria-label={sortDir === 'asc' ? 'Ordenar em ordem decrescente' : 'Ordenar em ordem crescente'}
                        title={sortDir === 'asc' ? 'Ordem decrescente' : 'Ordem crescente'}
                        className="dashboard__sort-button"
                    >
                        {sortDir === 'asc' ? <ChevronUp width={14} height={14} /> : <ChevronDown width={14} height={14} />}
                    </button>
                </div>
                <span className="dashboard__sync-status">
                    {sync.pending ? 'Sincronizando…' : sync.error ? 'Erro na sincronização' : 'Sincronizado'}
                </span>
                <button onClick={() => signOut()} className="dashboard__signout-button">Sair</button>
            </div>

            <div className="dashboard__grid">
                {visible.length === 0 ? (
                    <div className="dashboard__empty">
                        <ImageIcon className="dashboard__empty-icon" />
                        <h2 className="dashboard__empty-title">Você ainda não tem projetos</h2>
                        <p className="dashboard__empty-text">Clique em "Novo projeto" para começar a criar seu jardim.</p>
                    </div>
                ) : (
                    visible.map((project) => (
                        <ProjectCard key={project.id} project={project} onOpen={(id) => navigate(`/editor/${id}`)} />
                    ))
                )}
            </div>
        </div>
    )
}
