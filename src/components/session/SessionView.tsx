import clsx from 'clsx'
import { useIsMobile } from '../../app/viewport.js'
import { useTranslate } from '../../i18n/index.js'
import {
  exportSessionToHtml,
  exportSessionToMarkdown,
} from '../../services/chat/exportSingleChat.js'
import type { Session } from '../../services/chat/types.js'
import { ChatInput } from '../chatInput/ChatInput.js'
import { MessageList } from '../messages/MessageList.js'
import { MobileHeader } from './MobileHeader.js'
import styles from './SessionView.module.css'

/** 会话页：标题栏（移动端为顶栏）+ 消息列表，输入框吸底 */
export const SessionView = ({
  session,
  streaming,
  siderCollapsed,
}: {
  session: Session
  streaming: boolean
  siderCollapsed: boolean
}) => {
  const t = useTranslate()
  const isMobile = useIsMobile()
  const title = session.title || t('untitledChat')
  return (
    <div className={styles.view}>
      {isMobile ? (
        <MobileHeader title={title} />
      ) : (
        <div
          className={styles.header}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <div className={clsx(styles.title, siderCollapsed && styles.withCollapsedSider)}>
            {title}
          </div>
          {session.messages.length > 0 && (
            <div style={{ display: 'flex', gap: '8px', paddingRight: '16px' }}>
              <button
                type="button"
                onClick={() => exportSessionToMarkdown(session)}
                disabled={streaming}
                style={{
                  padding: '5px 12px',
                  fontSize: '13px',
                  borderRadius: '8px',
                  border: '1px solid var(--border-color, #d0d7de)',
                  background: 'transparent',
                  color: 'inherit',
                  cursor: streaming ? 'not-allowed' : 'pointer',
                  opacity: streaming ? 0.5 : 1,
                }}
              >
                Экспорт .md
              </button>
              <button
                type="button"
                onClick={() => exportSessionToHtml(session)}
                disabled={streaming}
                style={{
                  padding: '5px 12px',
                  fontSize: '13px',
                  borderRadius: '8px',
                  border: '1px solid var(--border-color, #d0d7de)',
                  background: 'transparent',
                  color: 'inherit',
                  cursor: streaming ? 'not-allowed' : 'pointer',
                  opacity: streaming ? 0.5 : 1,
                }}
              >
                Экспорт .html
              </button>
            </div>
          )}
        </div>
      )}
      <MessageList
        session={session}
        streaming={streaming}
        footer={
          <div className={styles.inputContainer}>
            <ChatInput sessionId={session.id} />
            <div className={styles.caveat}>{t('contentCaveat')}</div>
          </div>
        }
      />
    </div>
  )
}
