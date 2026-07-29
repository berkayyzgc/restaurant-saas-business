import { useState } from 'react'
import { getAccessToken } from '../services/auth.service'
import type { FormEvent } from 'react'

type ChatMessage = {
  id: number
  role: 'assistant' | 'user'
  content: string
}

type BusinessAiResponse = {
  reply: string
}

const API_URL = import.meta.env.VITE_API_URL

const quickQuestions = [
  'Bugünkü satışlar nasıl?',
  'En çok satan ürün hangisi?',
  'Yoğun saatler hangileri?',
  'Bana bir kampanya öner.',
]

export default function AiAssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: 'assistant',
      content:
        'Merhaba! Ben Restaurant OS AI Asistanıyım. Satışlar, siparişler, ürün performansı ve işletme önerileri hakkında bana soru sorabilirsiniz.',
    },
  ])

  const [question, setQuestion] = useState('')
  const [isReplying, setIsReplying] = useState(false)

  async function sendQuestion(value: string) {
    const cleanQuestion = value.trim()
    


    if (!cleanQuestion || isReplying) {
      return
    }

    const userMessage: ChatMessage = {
      id: Date.now(),
      role: 'user',
      content: cleanQuestion,
    }

    setMessages((currentMessages) => [
      ...currentMessages,
      userMessage,
    ])

    setQuestion('')
    setIsReplying(true)

    

    try {
  const accessToken = getAccessToken()

  const response = await fetch(
        `${API_URL}/business-ai/chat`,
        {
          method: 'POST',
          headers: {
  'Content-Type': 'application/json',
  Authorization: `Bearer ${accessToken}`,
},
          body: JSON.stringify({
            message: cleanQuestion,
            restaurantId: 4,
          }),
        },
      )

      if (!response.ok) {
        throw new Error(
          `AI isteği başarısız oldu: ${response.status}`,
        )
      }

      const data =
        (await response.json()) as BusinessAiResponse

      const assistantMessage: ChatMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content:
          data.reply ||
          'Şu anda yanıt oluşturulamadı.',
      }

      setMessages((currentMessages) => [
        ...currentMessages,
        assistantMessage,
      ])
    } catch (error) {
      console.error(
        'Business AI request failed:',
        error,
      )

      const errorMessage: ChatMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content:
          'AI asistanına şu anda ulaşılamıyor. Backend bağlantısını kontrol edip tekrar deneyin.',
      }

      setMessages((currentMessages) => [
        ...currentMessages,
        errorMessage,
      ])
    } finally {
      setIsReplying(false)
    }
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()
    void sendQuestion(question)
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">YAPAY ZEKA</p>

          <h2 className="page-title">
            AI İşletme Asistanı
          </h2>

          <p className="page-description">
            Restoran verilerini analiz et, sorular sor
            ve işletmen için öneriler al.
          </p>
        </div>

        <div className="table-count-badge">
          ✨ AI Beta
        </div>
      </div>

      <div
        className="panel-card"
        style={{
          minHeight: '650px',
          display: 'grid',
          gridTemplateRows: 'auto 1fr auto',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '24px',
            borderBottom: '1px solid #e2e8f0',
          }}
        >
          <p className="eyebrow">
            HIZLI SORULAR
          </p>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px',
              marginTop: '12px',
            }}
          >
            {quickQuestions.map((quickQuestion) => (
              <button
                key={quickQuestion}
                type="button"
                disabled={isReplying}
                onClick={() =>
                  void sendQuestion(quickQuestion)
                }
                style={{
                  padding: '10px 14px',
                  border: '1px solid #dbe3ee',
                  borderRadius: '999px',
                  background: '#ffffff',
                  cursor: isReplying
                    ? 'not-allowed'
                    : 'pointer',
                  fontWeight: 700,
                  color: '#334155',
                  opacity: isReplying ? 0.6 : 1,
                }}
              >
                {quickQuestion}
              </button>
            ))}
          </div>
        </div>

        <div
          style={{
            padding: '24px',
            overflowY: 'auto',
            background: '#f8fafc',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            {messages.map((message) => (
              <div
                key={message.id}
                style={{
                  display: 'flex',
                  justifyContent:
                    message.role === 'user'
                      ? 'flex-end'
                      : 'flex-start',
                }}
              >
                <div
                  style={{
                    maxWidth: '76%',
                    padding: '14px 16px',
                    borderRadius:
                      message.role === 'user'
                        ? '18px 18px 4px 18px'
                        : '18px 18px 18px 4px',
                    background:
                      message.role === 'user'
                        ? '#fbbf24'
                        : '#ffffff',
                    color: '#0f172a',
                    boxShadow:
                      '0 6px 18px rgba(15, 23, 42, 0.07)',
                    lineHeight: 1.6,
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {message.role === 'assistant' && (
                    <strong
                      style={{
                        display: 'block',
                        marginBottom: '6px',
                      }}
                    >
                      🤖 Restaurant OS AI
                    </strong>
                  )}

                  {message.content}
                </div>
              </div>
            ))}

            {isReplying && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-start',
                }}
              >
                <div
                  style={{
                    padding: '14px 16px',
                    borderRadius:
                      '18px 18px 18px 4px',
                    background: '#ffffff',
                    boxShadow:
                      '0 6px 18px rgba(15, 23, 42, 0.07)',
                  }}
                >
                  🤖 Restoran verileri analiz
                  ediliyor...
                </div>
              </div>
            )}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            display: 'flex',
            gap: '12px',
            padding: '20px 24px',
            borderTop: '1px solid #e2e8f0',
            background: '#ffffff',
          }}
        >
          <input
            type="text"
            value={question}
            disabled={isReplying}
            onChange={(event) =>
              setQuestion(event.target.value)
            }
            placeholder="Restoranınız hakkında bir soru sorun..."
            style={{
              flex: 1,
              padding: '14px 16px',
              borderRadius: '14px',
              border: '1px solid #cbd5e1',
              outline: 'none',
              fontSize: '15px',
            }}
          />

          <button
            type="submit"
            disabled={!question.trim() || isReplying}
            className="primary-button"
          >
            {isReplying
              ? 'Analiz ediliyor...'
              : 'Gönder ✨'}
          </button>
        </form>
      </div>
    </section>
  )
}