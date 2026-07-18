import { useState } from 'react'
import type { FormEvent } from 'react'

type ChatMessage = {
  id: number
  role: 'assistant' | 'user'
  content: string
}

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

  function createDemoReply(userQuestion: string) {
    const normalizedQuestion =
      userQuestion.toLocaleLowerCase('tr-TR')

    if (normalizedQuestion.includes('satış')) {
      return 'Şu anda demo modundayım. Backend bağlantısını tamamladıktan sonra günlük ciroyu, sipariş sayısını ve önceki günlerle karşılaştırmayı burada göstereceğim.'
    }

    if (
      normalizedQuestion.includes('en çok satan') ||
      normalizedQuestion.includes('ürün')
    ) {
      return 'Gerçek restoran verilerine bağlandığımda en çok ve en az satan ürünleri adet ve ciro bilgileriyle birlikte analiz edeceğim.'
    }

    if (
      normalizedQuestion.includes('yoğun') ||
      normalizedQuestion.includes('saat')
    ) {
      return 'Siparişlerin oluşturulma saatlerini analiz ederek restoranın yoğun saatlerini ve personel planlaması önerilerini sunacağım.'
    }

    if (
      normalizedQuestion.includes('kampanya') ||
      normalizedQuestion.includes('öner')
    ) {
      return 'Satışı düşük ürünleri, yoğun olmayan saatleri ve müşteri sipariş alışkanlıklarını değerlendirerek uygun kampanya önerileri hazırlayacağım.'
    }

    return 'Bu soru için gerçek restoran verilerine ihtiyacım var. Bir sonraki aşamada backend ve AI bağlantısını tamamladığımızda verilerinizi analiz ederek ayrıntılı cevap vereceğim.'
  }

  function sendQuestion(value: string) {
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

    window.setTimeout(() => {
      const assistantMessage: ChatMessage = {
        id: Date.now() + 1,
        role: 'assistant',
        content: createDemoReply(cleanQuestion),
      }

      setMessages((currentMessages) => [
        ...currentMessages,
        assistantMessage,
      ])

      setIsReplying(false)
    }, 700)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    sendQuestion(question)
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
                onClick={() => sendQuestion(quickQuestion)}
                style={{
                  padding: '10px 14px',
                  border: '1px solid #dbe3ee',
                  borderRadius: '999px',
                  background: '#ffffff',
                  cursor: 'pointer',
                  fontWeight: 700,
                  color: '#334155',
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
                    borderRadius: '18px 18px 18px 4px',
                    background: '#ffffff',
                    boxShadow:
                      '0 6px 18px rgba(15, 23, 42, 0.07)',
                  }}
                >
                  🤖 Analiz ediliyor...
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
            {isReplying ? 'Bekleyin...' : 'Gönder ✨'}
          </button>
        </form>
      </div>
    </section>
  )
}