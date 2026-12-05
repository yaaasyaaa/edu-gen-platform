import React, { useState, useMemo } from 'react'

import { Card, StatusBadge } from '@edu-gen/ui-library'
import { useParams} from 'react-router-dom'

import { tasksApi } from '../api/tasksApi'

import type { VariantCheckResult } from '../types/models'

export const TaskPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const [studentName, setStudentName] = useState('')
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [result, setResult] = useState<VariantCheckResult | null>(null)

  // Вычисляем вариант один раз при загрузке страницы (или смене ID)
  const variant = useMemo(() => {
    return id ? tasksApi.getVariant(id) : null
  }, [id])

  const handleAnswerChange = (taskId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [taskId]: value }))
  }

  const handleSubmit = async () => {
    if (!studentName.trim()) return alert('Пожалуйста, введите ваше имя!')
    if (!variant) return

    // Ищем короткие ответы на теорию
    const shortTheoryAnswers = variant.tasks.filter(task => {
      if (task.type === 'theory') {
        const ans = (answers[task.id] || '').trim()

        return ans.length > 0 && ans.length < 15 // если больше 0, но меньше 15
      }

      return false
    })

    // Ищем пустые ответы
    const emptyAnswers = variant.tasks.filter(task => {
      return !(answers[task.id] || '').trim()
    })

    if (emptyAnswers.length > 0) {
      const confirmEmpty = window.confirm(`Вы не ответили на ${emptyAnswers.length} вопрос(ов). Отправить работу?`)

      if (!confirmEmpty) return
    } else if (shortTheoryAnswers.length > 0) {
      const confirmShort = window.confirm(`У вас есть ${shortTheoryAnswers.length} слишком коротких ответов на теорию. Они могут не засчитаться. Отправить как есть?`)

      if (!confirmShort) return
    }

    const res = await tasksApi.checkVariant({
      variantId: variant.id,
      studentName,
      answers
    })

    setResult(res)
  }

  if (!variant) return <div style={{ padding: '20px' }}>Вариант не найден. Проверьте ссылку.</div>

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <h1>{variant.title}</h1>
      
      {!result ? (
        <Card title="Ответьте на вопросы">
          <input 
            placeholder="Ваше ФИО" 
            value={studentName} 
            onChange={(e) => setStudentName(e.target.value)}
            style={{ width: '100%', padding: '12px', marginBottom: '20px', boxSizing: 'border-box', fontSize: '1rem' }}
          />
          
          {variant.tasks.map((task, index) => (
            <div key={task.id} style={{ marginBottom: '30px', paddingBottom: '20px', borderBottom: '1px dashed #cbd5e1' }}>
              <h3>Вопрос {index + 1}: {task.question}</h3>
              
              {task.type === 'test' ? (
                <select 
                  value={answers[task.id] || ''} 
                  onChange={(e) => handleAnswerChange(task.id, e.target.value)}
                  style={{ width: '100%', padding: '10px' }}
                >
                  <option value="">Выберите ответ...</option>
                  {task.options?.map((opt, i) => (
                    <option key={opt} value={String(i)}>{String.fromCharCode(65 + i)}. {opt}</option>
                  ))}
                </select>
              ) : (
                <textarea
                  placeholder="Введите ответ..."
                  value={answers[task.id] || ''}
                  onChange={(e) => handleAnswerChange(task.id, e.target.value)}
                  rows={3}
                  style={{ width: '100%', padding: '10px', boxSizing: 'border-box' }}
                />
              )}
            </div>
          ))}

          <button 
            onClick={handleSubmit}
            style={{ width: '100%', padding: '15px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1.1rem', cursor: 'pointer', fontWeight: 'bold' }}
          >
            Завершить тест
          </button>
        </Card>
      ) : (
        <Card title="Результаты теста">
          <h2 style={{ textAlign: 'center', margin: '20px 0' }}>
            Вы ответили правильно на {result.correctTasks} из {result.totalTasks} заданий!
          </h2>
          
          <div style={{ marginTop: '30px' }}>
            {result.details.map((detail, i) => (
              <div key={detail.taskId} style={{ marginBottom: '15px', padding: '15px', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                <p><strong>Вопрос {i + 1}:</strong> {detail.taskQuestion}</p>
                <div style={{ marginTop: '10px' }}>
                  <StatusBadge status={detail.correct ? 'correct' : 'incorrect'} />
                  <span style={{ marginLeft: '10px', color: '#64748b', fontSize: '0.9rem' }}>{detail.explanation}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}