import { getLanguageByMonacoId, getLanguageByName } from '../../utils/languages'

export default function LanguageBadge({ language, size = 'sm' }) {
  const lang = getLanguageByMonacoId(language) || getLanguageByName(language)
  
  const sizes = {
    xs: { padding: '2px 6px', fontSize: '0.625rem' },
    sm: { padding: '4px 10px', fontSize: '0.75rem' },
    md: { padding: '6px 12px', fontSize: '0.875rem' }
  }

  if (!lang) {
    return (
      <span style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        background: 'rgba(107, 107, 138, 0.2)',
        color: 'var(--text-muted)',
        borderRadius: '4px',
        fontFamily: 'var(--font-mono)',
        fontWeight: 600,
        ...sizes[size]
      }}>
        {language}
      </span>
    )
  }

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      background: `${lang.color}20`,
      color: lang.color,
      borderRadius: '4px',
      fontFamily: 'var(--font-mono)',
      fontWeight: 600,
      ...sizes[size]
    }}>
      <span>{lang.icon}</span>
      {lang.name}
    </span>
  )
}

