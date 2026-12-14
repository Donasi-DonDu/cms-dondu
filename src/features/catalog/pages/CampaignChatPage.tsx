import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { SiteNavbar } from '@/app/layouts/SiteNavbar'
import { SiteFooter } from '@/app/layouts/SiteFooter'
import { Search, Send, MoreVertical, ChevronLeft, Star } from 'lucide-react'
import { getAuthToken } from '@/shared/lib/api-client'
import {
  deleteConversation,
  getConversationMessages,
  getConversations,
  markConversationRead,
  sendConversationMessage,
  startCampaignConversation,
  toggleConversationFavorite,
  type ConversationFilter,
  type ConversationItem,
  type ConversationMessage,
} from '@/features/catalog/api/conversationsApi'

function formatChatTime(raw?: string): string {
  if (!raw) return ''
  const date = new Date(raw)
  if (Number.isNaN(date.getTime())) return ''

  const now = new Date()
  const isSameDay =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()

  if (isSameDay) {
    return new Intl.DateTimeFormat('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(date)
  }

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
  }).format(date)
}

export function CampaignChatPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const campaignIdParam = searchParams.get('campaign_id')
  const isAuthenticated = Boolean(getAuthToken())

  const [chats, setChats] = useState<ConversationItem[]>([])
  const [activeChatId, setActiveChatId] = useState<string>('')
  const [messagesByChat, setMessagesByChat] = useState<Record<string, ConversationMessage[]>>({})
  const [activeTab, setActiveTab] = useState<ConversationFilter>('all')
  const [messageInput, setMessageInput] = useState('')
  const [chatSearch, setChatSearch] = useState('')
  const [navSearch, setNavSearch] = useState('')
  const [showMenu, setShowMenu] = useState(false)

  const [loadingChats, setLoadingChats] = useState(isAuthenticated)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const startedCampaignRef = useRef<string | null>(null)

  const loadConversations = useCallback(
    async (filter: ConversationFilter, signal?: AbortSignal) => {
      if (!getAuthToken()) {
        setLoadingChats(false)
        return
      }
      setLoadingChats(true)
      setError(null)
      try {
        const list = await getConversations(filter, 30, signal)
        if (signal?.aborted) return
        setChats(list)
        setActiveChatId((prev) => {
          if (prev && list.some((c) => c.id === prev)) return prev
          return list[0]?.id ?? ''
        })
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return
        if (!signal?.aborted) {
          setError(err instanceof Error ? err.message : 'Gagal memuat percakapan.')
        }
      } finally {
        if (!signal?.aborted) setLoadingChats(false)
      }
    },
    [],
  )

  useEffect(() => {
    const controller = new AbortController()
    void loadConversations(activeTab, controller.signal)
    return () => controller.abort()
  }, [activeTab, loadConversations])

  // Jika masuk dari tombol "Hubungi Penggalang" (?campaign_id=...), buka/mulai percakapan.
  useEffect(() => {
    if (!campaignIdParam || !getAuthToken()) return
    if (startedCampaignRef.current === campaignIdParam) return
    startedCampaignRef.current = campaignIdParam

    let cancelled = false
    void startCampaignConversation(campaignIdParam)
      .then((created) => {
        if (cancelled) return
        setChats((prev) => {
          const exists = prev.some((c) => c.id === created.id)
          return exists ? prev : [created, ...prev]
        })
        setActiveChatId(created.id)
        setSearchParams({}, { replace: true })
      })
      .catch((err) => {
        if (!cancelled) {
          setActionError(
            err instanceof Error ? err.message : 'Gagal memulai percakapan dengan penggalang.',
          )
        }
      })

    return () => {
      cancelled = true
    }
  }, [campaignIdParam, setSearchParams])

  // Muat riwayat pesan saat activeChatId berubah, dan tandai telah dibaca jika ada unread.
  useEffect(() => {
    if (!activeChatId || !getAuthToken()) return
    const controller = new AbortController()
    setLoadingMessages(true)
    setActionError(null)

    void getConversationMessages(activeChatId, 50, controller.signal)
      .then((msgs) => {
        if (controller.signal.aborted) return
        setMessagesByChat((prev) => ({ ...prev, [activeChatId]: msgs }))
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        if (!controller.signal.aborted) {
          setActionError(err instanceof Error ? err.message : 'Gagal memuat riwayat pesan.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingMessages(false)
      })

    const activeChat = chats.find((c) => c.id === activeChatId)
    if (activeChat && activeChat.unreadCount > 0) {
      void markConversationRead(activeChatId)
        .then(() => {
          setChats((prev) =>
            prev.map((c) => (c.id === activeChatId ? { ...c, unreadCount: 0 } : c)),
          )
        })
        .catch(() => {
          // Abaikan error read marker agar tidak mengganggu tampilan pesan.
        })
    }

    return () => controller.abort()
  }, [activeChatId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeChatId, messagesByChat[activeChatId]?.length])

  const filteredChats = chats.filter((chat) => {
    const query = chatSearch.trim().toLowerCase()
    if (!query) return true
    return (
      chat.participantName.toLowerCase().includes(query) ||
      chat.campaignName.toLowerCase().includes(query) ||
      chat.lastMessage.toLowerCase().includes(query)
    )
  })

  const currentChat =
    filteredChats.find((c) => c.id === activeChatId) ||
    chats.find((c) => c.id === activeChatId) ||
    filteredChats[0] ||
    null

  const currentMessages = currentChat ? (messagesByChat[currentChat.id] ?? []) : []

  const handleSelectChat = (id: string) => {
    setActiveChatId(id)
    setShowMenu(false)
  }

  const handleToggleFavorite = async () => {
    if (!currentChat) return
    const nextFavorite = !currentChat.isFavorite
    setShowMenu(false)
    setActionError(null)
    try {
      await toggleConversationFavorite(currentChat.id, nextFavorite)
      setChats((prev) =>
        prev
          .map((c) => (c.id === currentChat.id ? { ...c, isFavorite: nextFavorite } : c))
          .filter((c) => (activeTab === 'favorite' ? c.isFavorite : true)),
      )
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Gagal mengubah status favorit percakapan.',
      )
    }
  }

  const handleDeleteChat = async () => {
    if (!currentChat) return
    const targetId = currentChat.id
    setShowMenu(false)
    setActionError(null)
    try {
      await deleteConversation(targetId)
      const remaining = chats.filter((c) => c.id !== targetId)
      setChats(remaining)
      if (activeChatId === targetId) {
        setActiveChatId(remaining[0]?.id ?? '')
      }
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Gagal menghapus percakapan.',
      )
    }
  }

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    const text = messageInput.trim()
    if (!text || !currentChat || sending) return

    setSending(true)
    setActionError(null)
    try {
      const sent = await sendConversationMessage(currentChat.id, text)
      setMessagesByChat((prev) => ({
        ...prev,
        [currentChat.id]: [...(prev[currentChat.id] ?? []), sent],
      }))
      setChats((prev) =>
        prev.map((chat) =>
          chat.id === currentChat.id
            ? {
                ...chat,
                lastMessage: sent.content || text,
                lastMessageAt: sent.createdAt || new Date().toISOString(),
              }
            : chat,
        ),
      )
      setMessageInput('')
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Gagal mengirim pesan. Silakan coba lagi.',
      )
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="landing-root catalog-root min-h-screen w-full bg-[#f4f6f5] text-[#1e293b]">
      <SiteNavbar query={navSearch} onQueryChange={setNavSearch} />

      <main className="container-x py-3 sm:py-4">
        <div className="mb-2.5">
          <Link
            to={-1 as unknown as string}
            className="inline-flex items-center gap-1 text-[12px] font-medium text-brand-600 transition-colors hover:text-brand-700"
          >
            <ChevronLeft className="size-3.5" />
            <span>Kembali ke Campaign</span>
          </Link>
        </div>

        {!isAuthenticated ? (
          <div className="rounded-2xl border border-line bg-white p-10 text-center shadow-card">
            <h1 className="text-[16px] font-bold text-ink">Masuk untuk Mengakses Pesan</h1>
            <p className="mt-2 text-[12.5px] text-muted">
              Silakan login terlebih dahulu untuk memulai atau melihat percakapan dengan penggalang donasi.
            </p>
            <Link
              to="/login"
              className="mt-4 inline-flex items-center rounded-full bg-brand-600 px-6 py-2.5 text-[12.5px] font-semibold text-white transition hover:bg-brand-700"
            >
              Masuk ke DonDu
            </Link>
          </div>
        ) : (
          <div className="grid min-h-[410px] grid-cols-1 overflow-hidden rounded-2xl border border-line bg-white shadow-card lg:grid-cols-12">
            {/* Kolom Kiri: Daftar Pesan */}
            <aside className="flex flex-col border-b border-line p-4 lg:col-span-4 lg:border-r lg:border-b-0">
              <h1 className="text-[16px] font-bold text-ink">Pesan</h1>

              <div className="relative mt-2.5">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted">
                  <Search className="size-3.5" />
                </span>
                <input
                  type="text"
                  value={chatSearch}
                  onChange={(e) => setChatSearch(e.target.value)}
                  placeholder="Cari Percakapan"
                  className="w-full rounded-full border border-line bg-white py-1.5 pr-4 pl-9 text-[12px] text-ink placeholder-muted focus:border-brand-500 focus:outline-none"
                />
              </div>

              <div className="mt-3 flex items-center gap-5 border-b border-line pb-2 text-[12px] font-medium text-muted">
                <button
                  type="button"
                  onClick={() => setActiveTab('all')}
                  className={`-mb-[9px] pb-2 transition-colors ${
                    activeTab === 'all'
                      ? 'border-b-2 border-brand-600 font-semibold text-brand-600'
                      : 'hover:text-ink'
                  }`}
                >
                  Semua
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('unread')}
                  className={`-mb-[9px] pb-2 transition-colors ${
                    activeTab === 'unread'
                      ? 'border-b-2 border-brand-600 font-semibold text-brand-600'
                      : 'hover:text-ink'
                  }`}
                >
                  Belum Dibaca
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('favorite')}
                  className={`-mb-[9px] pb-2 transition-colors ${
                    activeTab === 'favorite'
                      ? 'border-b-2 border-brand-600 font-semibold text-brand-600'
                      : 'hover:text-ink'
                  }`}
                >
                  Favorit
                </button>
              </div>

              <div className="mt-2.5 max-h-[260px] flex-1 space-y-1 overflow-y-auto pr-0.5">
                {loadingChats ? (
                  <div className="space-y-2 py-1">
                    {[0, 1, 2].map((idx) => (
                      <div key={idx} className="flex items-center gap-3 rounded-xl px-3 py-2">
                        <span className="size-8 shrink-0 rounded-full skeleton-shimmer" />
                        <div className="flex-1 space-y-1.5">
                          <div className="h-3 w-32 rounded-full skeleton-shimmer" />
                          <div className="h-2.5 w-44 rounded-full skeleton-shimmer" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : error ? (
                  <div className="py-6 text-center text-[12px] text-red-600">{error}</div>
                ) : filteredChats.length === 0 ? (
                  <div className="py-8 text-center text-[12px] text-muted">
                    Tidak ada percakapan.
                  </div>
                ) : (
                  filteredChats.map((chat) => {
                    const isActive = currentChat?.id === chat.id
                    return (
                      <div
                        key={chat.id}
                        onClick={() => handleSelectChat(chat.id)}
                        className={`flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 transition-colors ${
                          isActive ? 'bg-[#e8f4ee]' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#dceee5] text-[11px] font-bold text-brand-700">
                            {chat.initials}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1">
                              <h2 className="truncate text-[12px] font-bold text-ink">
                                {chat.participantName}
                              </h2>
                              {chat.isFavorite && (
                                <Star className="size-3 shrink-0 fill-amber-400 text-amber-400" />
                              )}
                            </div>
                            <p className="mt-0.5 truncate text-[11px] text-muted">
                              {chat.lastMessage}
                            </p>
                          </div>
                        </div>

                        <div className="ml-2 flex shrink-0 flex-col items-end gap-1">
                          <span className="text-[10px] text-muted">
                            {formatChatTime(chat.lastMessageAt)}
                          </span>
                          {!isActive && chat.unreadCount > 0 && (
                            <span className="flex size-4 items-center justify-center rounded-full bg-brand-600 text-[9px] font-bold text-white">
                              {chat.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </aside>

            {/* Kolom Kanan: Ruang Chat */}
            <section className="relative flex flex-col bg-white lg:col-span-8">
              {!currentChat ? (
                <div className="flex flex-1 items-center justify-center p-8 text-[12.5px] text-muted">
                  {loadingChats ? 'Memuat percakapan...' : 'Pilih atau mulai percakapan dari halaman campaign.'}
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between border-b border-line px-5 py-2.5">
                    <div className="flex items-center gap-3">
                      <div className="flex size-8 items-center justify-center rounded-full bg-[#dceee5] text-[11px] font-bold text-brand-700">
                        {currentChat.initials}
                      </div>
                      <div>
                        <h2 className="text-[13px] font-bold text-ink">
                          {currentChat.participantName}
                        </h2>
                        <div className="flex items-center gap-1.5">
                          <span className="size-1.5 rounded-full bg-emerald-500" />
                          <span className="text-[10.5px] text-muted">
                            {currentChat.isFundraiser ? 'Penggalang Terverifikasi' : 'Aktif'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setShowMenu((prev) => !prev)}
                        className="rounded-lg p-1.5 text-muted transition-colors hover:bg-slate-100 hover:text-ink"
                      >
                        <MoreVertical className="size-4" />
                      </button>
                      {showMenu && (
                        <div className="absolute right-0 z-10 mt-1.5 w-44 rounded-xl border border-line bg-white py-1 shadow-md">
                          <button
                            type="button"
                            onClick={() => void handleToggleFavorite()}
                            className="w-full px-3.5 py-2 text-left text-[12px] font-medium text-ink hover:bg-slate-50"
                          >
                            {currentChat.isFavorite ? 'Hapus dari Favorit' : 'Tandai Favorit'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteChat()}
                            className="w-full px-3.5 py-2 text-left text-[12px] font-medium text-red-600 hover:bg-red-50"
                          >
                            Hapus Percakapan
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-5 pt-2.5 pb-1">
                    <div className="rounded-lg border border-line bg-white px-3.5 py-1.5 text-[11.5px] text-muted">
                      Percakapan tentang campaign{' '}
                      <span className="font-semibold text-brand-600">
                        &quot;{currentChat.campaignName}&quot;
                      </span>
                    </div>
                  </div>

                  {actionError && (
                    <div className="mx-5 mt-1 rounded-lg bg-red-50 px-3 py-1.5 text-[11px] text-red-600">
                      {actionError}
                    </div>
                  )}

                  <div className="h-[195px] flex-1 space-y-2.5 overflow-y-auto px-5 py-2.5 sm:h-[220px]">
                    {loadingMessages ? (
                      <div className="space-y-2.5 py-2">
                        <div className="h-8 w-52 rounded-2xl skeleton-shimmer" />
                        <div className="ml-auto h-8 w-44 rounded-2xl skeleton-shimmer" />
                        <div className="h-8 w-60 rounded-2xl skeleton-shimmer" />
                      </div>
                    ) : currentMessages.length === 0 ? (
                      <div className="py-8 text-center text-[11.5px] text-muted">
                        Belum ada pesan. Mulailah mengirim pesan kepada penggalang.
                      </div>
                    ) : (
                      <>
                        <div className="text-center">
                          <span className="text-[10.5px] text-muted">Percakapan</span>
                        </div>

                        {currentMessages.map((msg) => (
                          <div
                            key={msg.id}
                            className={`flex ${msg.isMine ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-[12px] leading-relaxed ${
                                msg.isMine
                                  ? 'bg-[#e3f1ea] text-ink'
                                  : 'bg-[#f1f3f2] text-ink'
                              }`}
                            >
                              <p>{msg.content}</p>
                              {msg.createdAt && (
                                <p className="mt-0.5 text-right text-[9.5px] text-muted">
                                  {formatChatTime(msg.createdAt)}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                        <div ref={messagesEndRef} />
                      </>
                    )}
                  </div>

                  <form onSubmit={(e) => void handleSendMessage(e)} className="bg-white px-5 py-3">
                    <div className="relative flex items-center">
                      <input
                        type="text"
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        placeholder="Ketik Pesan"
                        maxLength={5000}
                        disabled={sending}
                        className="w-full rounded-full border border-brand-500/70 bg-white py-2 pr-11 pl-4 text-[12px] text-ink placeholder-muted focus:border-brand-600 focus:outline-none disabled:opacity-60"
                      />
                      <button
                        type="submit"
                        disabled={sending || !messageInput.trim()}
                        className="absolute right-2.5 flex size-7 items-center justify-center rounded-full text-brand-600 transition-colors hover:bg-brand-50 disabled:opacity-40"
                      >
                        <Send className="size-3.5" />
                      </button>
                    </div>
                  </form>
                </>
              )}
            </section>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  )
}

export default CampaignChatPage
