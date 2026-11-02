import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useProjectsStore } from '@/store/projectsStore'
import { Plus, Search, RefreshCw, Image as ImageIcon, ChevronDown, ChevronUp } from 'lucide-react'
import { ProjectCard } from './ProjectCard'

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
        <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16, minHeight: '100vh', backgroundColor: '#fff', colorScheme: 'light' }}>
            <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.5px' }}>VerdeForma</span>
                    {user && (
                        <span style={{ fontSize: 13, color: '#6b6375', padding: '2px 8px', border: '1px solid #e5e4e7', borderRadius: 12, background: '#f4f3ec' }}>{user.email}</span>
                    )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                        onClick={syncPending}
                        disabled={sync.pending}
                        style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px', border: '1px solid #2f6b3a', background: sync.pending ? '#f3f4f6' : '#fff', color: sync.pending ? '#6b6375' : '#2f6b3a', borderRadius: 8, cursor: sync.pending ? 'not-allowed' : 'pointer', fontSize: 13, fontWeight: 600, opacity: sync.pending ? 0.75 : 1 }}
                    >
                        <RefreshCw style={{ width: 14, height: 14 }} />
                        {sync.pending ? 'Sincronizando…' : 'Sincronizar'}
                    </button>
                    <button
                        onClick={() => navigate('/projects/new')}
                        style={{ padding: '10px 16px', background: '#7c22c4', color: '#fff', border: '1px solid #7c22c4', borderRadius: 8, fontWeight: 600, cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}
                    >
                        <Plus width={18} height={18} />
                        Novo projeto
                    </button>
                </div>
            </header>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', width: 280 }}>
                    <Search style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 16, height: 16, color: '#6b6375' }} />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Pesquisar projetos"
                        style={{ width: '100%', padding: '8px 10px 8px 34px', border: '1px solid #e5e4e7', borderRadius: 8, fontSize: 14, boxSizing: 'border-box' }}
                    />
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as 'date' | 'name')}
                        style={{ padding: '6px 10px', border: '1px solid #e5e4e7', borderRadius: 6, fontSize: 13, background: '#fff' }}
                    >
                        <option value="date">Mais recentes</option>
                        <option value="name">Nome A-Z</option>
                    </select>
                    <button
                        onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
                        aria-label={sortDir === 'asc' ? 'Ordenar em ordem decrescente' : 'Ordenar em ordem crescente'}
                        title={sortDir === 'asc' ? 'Ordem decrescente' : 'Ordem crescente'}
                        style={{ padding: '6px 10px', border: '1px solid #d1d5db', borderRadius: 6, fontSize: 13, background: '#fff', color: '#374151', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                        {sortDir === 'asc' ? <ChevronUp width={14} height={14} /> : <ChevronDown width={14} height={14} />}
                    </button>
                </div>
                <span style={{ fontSize: 13, color: '#6b6375' }}>
                    {sync.pending ? 'Sincronizando…' : sync.error ? 'Erro na sincronização' : 'Sincronizado'}
                </span>
                <button onClick={() => signOut()} style={{ marginLeft: 'auto', padding: '6px 12px', fontSize: 13, fontWeight: 600, color: '#7c22c4', background: '#fff', border: '1px solid #e5e4e7', borderRadius: 6, cursor: 'pointer' }}>Sair</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16, flex: 1 }}>
                {visible.length === 0 ? (
                    <div style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 60, color: '#6b6375', textAlign: 'center' }}>
                        <ImageIcon width={48} height={48} opacity={0.4} />
                        <h2 style={{ marginTop: 12, color: '#08060d' }}>Você ainda não tem projetos</h2>
                        <p style={{ marginTop: 6 }}>Clique em "Novo projeto" para começar a criar seu jardim.</p>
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
