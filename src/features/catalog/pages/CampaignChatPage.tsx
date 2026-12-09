import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SiteNavbar } from '@/app/layouts/SiteNavbar'
import { SiteFooter } from '@/app/layouts/SiteFooter'
import { Search, Send, MoreVertical, ChevronLeft } from 'lucide-react'

interface Message {
  sender: 'user' | 'relawan'
  text: string
  time: string
}

interface ChatRoom {
  id: string
  name: string
  initials: string
  lastMessage: string
  time: string
  unreadCount?: number
  campaignName: string
  isFavorite?: boolean
  messages: Message[]
}

const INITIAL_CHATS: ChatRoom[] = [
  {
    id: '1',
    name: 'Tim Relawan Akrthula',
    initials: 'AR',
    lastMessage: 'Halo kak, terima kasih sudah...',
    time: 'Kemarin',
    unreadCount: 2,
    campaignName: 'Kebutuhan Akrthula',
    isFavorite: true,
    messages: [
      {
        sender: 'relawan',
        text: 'Halo kak, terima kasih sudah menghubungi kami. Ada yang bisa kami bantu?',
        time: 'Kemarin',
      },
      {
        sender: 'user',
        text: 'Permisi kak, untuk donasi ini akan di salurkan kemana?',
        time: 'Kemarin',
      },
    ],
  },
  {
    id: '2',
    name: 'Tim Relawan Akrthula',
    initials: 'AR',
    lastMessage: 'Halo kak, terima kasih sudah...',
    time: 'Kemarin',
    unreadCount: 2,
    campaignName: 'Kebutuhan Akrthula',
    isFavorite: false,
    messages: [
      {
        sender: 'relawan',
        text: 'Halo kak, terima kasih sudah menghubungi kami. Ada yang bisa kami bantu?',
        time: 'Kemarin',
      },
      {
        sender: 'user',
        text: 'Permisi kak, untuk donasi ini akan di salurkan kemana?',
        time: 'Kemarin',
      },
    ],
  },
  {
    id: '3',
    name: 'Tim Relawan Akrthula',
    initials: 'AR',
    lastMessage: 'Halo kak, terima kasih sudah...',
    time: 'Kemarin',
    unreadCount: 2,
    campaignName: 'Kebutuhan Akrthula',
    isFavorite: true,
    messages: [
      {
        sender: 'relawan',
        text: 'Halo kak, terima kasih sudah menghubungi kami. Ada yang bisa kami bantu?',
        time: 'Kemarin',
      },
      {
        sender: 'user',
        text: 'Permisi kak, untuk donasi ini akan di salurkan kemana?',
        time: 'Kemarin',
      },
    ],
  },
  {
    id: '4',
    name: 'Tim Relawan Akrthula',
    initials: 'AR',
    lastMessage: 'Halo kak, terima kasih sudah...',
    time: 'Kemarin',
    unreadCount: 2,
    campaignName: 'Kebutuhan Akrthula',
    isFavorite: false,
    messages: [
      {
        sender: 'relawan',
        text: 'Halo kak, terima kasih sudah menghubungi kami. Ada yang bisa kami bantu?',
        time: 'Kemarin',
      },
      {
        sender: 'user',
        text: 'Permisi kak, untuk donasi ini akan di salurkan kemana?',
        time: 'Kemarin',
      },
    ],
  },
]

export function CampaignChatPage() {
  const [chats, setChats] = useState<ChatRoom[]>(INITIAL_CHATS)
  const [activeChatId, setActiveChatId] = useState<string>('1')
  const [activeTab, setActiveTab] = useState<'semua' | 'belumDibaca' | 'favorit'>('semua')
  const [messageInput, setMessageInput] = useState('')
  const [chatSearch, setChatSearch] = useState('')
  const [navSearch, setNavSearch] = useState('')
  const [showMenu, setShowMenu] = useState(false)

  const filteredChats = chats.filter((chat) => {
    const query = chatSearch.trim().toLowerCase()
    const matchesSearch =
      !query ||
      chat.name.toLowerCase().includes(query) ||
      chat.campaignName.toLowerCase().includes(query) ||
      chat.lastMessage.toLowerCase().includes(query)

    if (!matchesSearch) return false
    if (activeTab === 'belumDibaca') return (chat.unreadCount ?? 0) > 0
    if (activeTab === 'favorit') return Boolean(chat.isFavorite)
    return true
  })

  const currentChat =
    filteredChats.find((c) => c.id === activeChatId) ||
    chats.find((c) => c.id === activeChatId) ||
    filteredChats[0] ||
    chats[0]

  const handleSelectChat = (id: string) => {
    setActiveChatId(id)
    setShowMenu(false)
    setChats((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c))
    )
  }

  const handleDeleteChat = () => {
    if (!currentChat) return
    const targetId = currentChat.id
    const remaining = chats.filter((c) => c.id !== targetId)
    setChats(remaining)
    setShowMenu(false)
    if (activeChatId === targetId) {
      setActiveChatId(remaining[0]?.id ?? '')
    }
  }

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!messageInput.trim() || !currentChat) return

    const text = messageInput.trim()
    const newMessage: Message = {
      sender: 'user',
      text,
      time: 'Baru saja',
    }

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === currentChat.id
          ? {
              ...chat,
              lastMessage: text,
              time: 'Baru saja',
              messages: [...chat.messages, newMessage],
            }
          : chat
      )
    )
    setMessageInput('')
  }

  return (
    <div className="landing-root catalog-root min-h-screen w-full bg-[#f4f6f5] text-[#1e293b]">
      <SiteNavbar query={navSearch} onQueryChange={setNavSearch} />

      <main className="container-x py-3 sm:py-4">
        <div className="mb-2.5">
          <Link
            to={-1 as any}
            className="inline-flex items-center gap-1 text-[12px] font-medium text-brand-600 transition-colors hover:text-brand-700"
          >
            <ChevronLeft className="size-3.5" />
            <span>Kembali ke Campaign</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-line bg-white shadow-card lg:grid-cols-12 min-h-[410px]">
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
                onClick={() => setActiveTab('semua')}
                className={`-mb-[9px] pb-2 transition-colors ${
                  activeTab === 'semua'
                    ? 'border-b-2 border-brand-600 font-semibold text-brand-600'
                    : 'hover:text-ink'
                }`}
              >
                Semua
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('belumDibaca')}
                className={`-mb-[9px] pb-2 transition-colors ${
                  activeTab === 'belumDibaca'
                    ? 'border-b-2 border-brand-600 font-semibold text-brand-600'
                    : 'hover:text-ink'
                }`}
              >
                Belum Dibaca
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('favorit')}
                className={`-mb-[9px] pb-2 transition-colors ${
                  activeTab === 'favorit'
                    ? 'border-b-2 border-brand-600 font-semibold text-brand-600'
                    : 'hover:text-ink'
                }`}
              >
                Favorit
              </button>
            </div>

            <div className="mt-2.5 flex-1 space-y-1 overflow-y-auto pr-0.5 max-h-[260px]">
              {filteredChats.length === 0 ? (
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
                          <h2 className="truncate text-[12px] font-bold text-ink">
                            {chat.name}
                          </h2>
                          <p className="mt-0.5 truncate text-[11px] text-muted">
                            {chat.lastMessage}
                          </p>
                        </div>
                      </div>

                      <div className="ml-2 flex shrink-0 flex-col items-end gap-1">
                        <span className="text-[10px] text-muted">{chat.time}</span>
                        {!isActive && (chat.unreadCount ?? 0) > 0 && (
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
                Tidak ada percakapan aktif.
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
                        {currentChat.name}
                      </h2>
                      <div className="flex items-center gap-1.5">
                        <span className="size-1.5 rounded-full bg-emerald-500" />
                        <span className="text-[10.5px] text-muted">Aktif Sekarang</span>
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
                      <div className="absolute right-0 z-10 mt-1.5 w-40 rounded-xl border border-line bg-white py-1 shadow-md">
                        <button
                          type="button"
                          onClick={handleDeleteChat}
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

                <div className="flex-1 space-y-2.5 overflow-y-auto px-5 py-2.5 h-[195px] sm:h-[220px]">
                  <div className="text-center">
                    <span className="text-[10.5px] text-muted">Percakapan</span>
                  </div>

                  {currentChat.messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex ${
                        msg.sender === 'user' ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <div
                        className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-[12px] leading-relaxed ${
                          msg.sender === 'user'
                            ? 'bg-[#e3f1ea] text-ink'
                            : 'bg-[#f1f3f2] text-ink'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendMessage} className="px-5 py-3 bg-white">
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      placeholder="Ketik Pesan"
                      className="w-full rounded-full border border-brand-500/70 bg-white py-2 pr-11 pl-4 text-[12px] text-ink placeholder-muted focus:border-brand-600 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="absolute right-2.5 flex size-7 items-center justify-center rounded-full text-brand-600 transition-colors hover:bg-brand-50"
                    >
                      <Send className="size-3.5" />
                    </button>
                  </div>
                </form>
              </>
            )}
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}

export default CampaignChatPage