import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import clsx from 'clsx'
import EmptyState from '@/components/ui/EmptyState'
import Spinner from '@/components/ui/Spinner'
import ConversationList from '@/components/chat/ConversationList'
import ChatThread from '@/components/chat/ChatThread'
import NewMessagePicker from '@/components/chat/NewMessagePicker'
import { useStartConversation } from '@/hooks/useChat'

// /messages?c=<conversationId> opens a conversation; /messages?user=<userId> opens (or
// starts) the conversation with that person and then switches to ?c=.
export default function MessagesPage() {
  const [params, setParams] = useSearchParams()
  const selectedId = params.get('c')
  const userParam = params.get('user')
  const [pickerOpen, setPickerOpen] = useState(false)
  const start = useStartConversation()
  const handledUser = useRef(null)

  const select = (id) => setParams(id ? { c: String(id) } : {})

  useEffect(() => {
    if (!userParam || handledUser.current === userParam) return
    handledUser.current = userParam
    start.mutate(Number(userParam), {
      onSuccess: (res) => setParams({ c: String(res.data.id) }, { replace: true }),
      onError: () => setParams({}, { replace: true }),
    })
  }, [userParam, start, setParams])

  let thread
  if (userParam) {
    thread = (
      <div className="flex h-full items-center justify-center">
        <Spinner />
      </div>
    )
  } else if (selectedId) {
    thread = <ChatThread key={selectedId} conversationId={Number(selectedId)} onBack={() => select(null)} backClassName="md:hidden" />
  } else {
    thread = (
      <div className="flex h-full items-center justify-center">
        <EmptyState icon="lucide:messages-square" title="Your messages" message="Pick a conversation, or start a new one." />
      </div>
    )
  }

  const showThread = Boolean(selectedId || userParam)

  return (
    <div className="grid h-[calc(100dvh-7rem)] min-h-[26rem] overflow-hidden rounded-lg border border-line bg-surface shadow-sm md:grid-cols-[20rem_1fr]">
      <div className={clsx('min-h-0 border-line md:block md:border-r', showThread ? 'hidden' : 'block')}>
        <ConversationList selectedId={selectedId} onSelect={select} onNew={() => setPickerOpen(true)} />
      </div>
      <div className={clsx('min-h-0 md:block', showThread ? 'block' : 'hidden')}>{thread}</div>
      <NewMessagePicker
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onStarted={(id) => {
          setPickerOpen(false)
          select(id)
        }}
      />
    </div>
  )
}
