import React, { useState } from 'react'

import { Card, Button } from '@edu-gen/ui-library'
import { Link } from 'react-router-dom'

import { tasksApi } from '../api/tasksApi'

export const DashboardPage: React.FC = () => {
  const results = tasksApi.getResults() || []
  const totalVariants = results.length
  const recentResults = [...results].reverse().slice(0, 3)
  
  const myVariants = tasksApi.getAllVariants() || []
  const [expandedVariantId, setExpandedVariantId] = useState<string | null>(null)

  const toggleVariant = (id: string) => {
    setExpandedVariantId(prev => (prev === id ? null : id))
  }

  // Функция копирования ссылки
  const handleCopyLink = (id: string) => {
    const url = `${window.location.origin}/task/${id}`

    navigator.clipboard.writeText(url)
      .then(() => alert('Ссылка скопирована в буфер обмена!'))
      .catch(() => alert('Не удалось скопировать ссылку. Попробуйте вручную.'))
  }

  return (
    <div>
      <h1>Личный кабинет</h1>
      <p style={{ color: '#64748b', marginBottom: '30px' }}>
        Добро пожаловать! Здесь вы можете управлять вариантами и просматривать результаты.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px', marginBottom: '30px' }}>
        <Card title="Быстрые действия">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <Link to="/generate" style={{ textDecoration: 'none' }}>
              <Button onClick={() => {}}>Создать новый вариант</Button>
            </Link>
            <Link to="/check" style={{ textDecoration: 'none' }}>
              <Button onClick={() => {}}>Проверить работы</Button>
            </Link>
          </div>
        </Card>

        <Card title="Сводка">
          <p style={{ fontSize: '1.2rem', margin: '10px 0' }}>
            Всего сдано работ: <strong>{totalVariants}</strong>
          </p>
          <p style={{ fontSize: '1rem', color: '#64748b' }}>
            Перейдите во вкладку «Статистика», чтобы увидеть детальные цифры.
          </p>
        </Card>
      </div>

      {/* Блок: Мои варианты */}
      <div style={{ marginBottom: '30px' }}>
        <Card title="Мои созданные варианты">
          {myVariants.length === 0 ? (
            <p style={{ color: '#94a3b8' }}>Вы еще не создали ни одного варианта.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[...myVariants].reverse().map(v => {
                const isOpen = expandedVariantId === v.id

                return (
                  <div key={v.id} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden', background: '#fff' }}>
                    <div style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: isOpen ? '#f8fafc' : '#fff' }}>
                      <div>
                        <strong style={{ fontSize: '1.1rem', color: '#0f172a' }}>{v.title}</strong>
                        <div style={{ fontSize: '0.9rem', color: '#64748b', marginTop: '4px' }}>
                          Заданий: {v.tasks.length}
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button 
                          onClick={() => toggleVariant(v.id)}
                          style={{ padding: '8px 16px', background: '#e2e8f0', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '500', color: '#334155' }}
                        >
                          {isOpen ? 'Скрыть' : 'Посмотреть вариант'}
                        </button>
                        <button 
                          onClick={() => handleCopyLink(v.id)}
                          style={{ padding: '8px 16px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}
                        >
                          Скопировать ссылку для студента
                        </button>
                      </div>
                    </div>

                    {/* Раскрывающийся список заданий с ответами */}
                    {isOpen && (
                      <div style={{ padding: '16px', borderTop: '1px solid #e2e8f0', background: '#fafafa' }}>
                        {v.tasks.map((task, i) => {
                          const correct = task.type === 'test' && task.options
                            ? `${String.fromCharCode(65 + Number(task.correctAnswer))}. ${task.options[Number(task.correctAnswer)]}`
                            : String(task.correctAnswer)

                          return (
                            <div key={task.id} style={{ marginBottom: '15px', paddingBottom: '10px', borderBottom: '1px dashed #cbd5e1' }}>
                              <p style={{ margin: '0 0 8px 0', fontWeight: 'bold' }}>
                                {i + 1}. [{task.type === 'test' ? 'Тест' : 'Теория'}] {task.question}
                              </p>
                              {task.options && (
                                <ul style={{ margin: '5px 0', paddingLeft: '20px', color: '#475569' }}>
                                  {task.options.map((opt, idx) => (
                                    <li key={opt} style={{ color: idx === Number(task.correctAnswer) ? '#166534' : '#475569', fontWeight: idx === Number(task.correctAnswer) ? 'bold' : 'normal' }}>
                                      {String.fromCharCode(65 + idx)}. {opt}
                                    </li>
                                  ))}
                                </ul>
                              )}
                              <p style={{ margin: '5px 0', color: '#166534' }}>
                                <strong>Правильный ответ:</strong> {correct}
                              </p>
                              <p style={{ margin: '5px 0', color: '#64748b', fontSize: '0.9rem' }}>
                                💡 {task.explanation}
                              </p>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      </div>

      <Card title="Последние сданные работы">
        {recentResults.length === 0 ? (
          <p style={{ color: '#94a3b8' }}>Пока нет сданных работ.</p>
        ) : (
          <ul style={{ paddingLeft: '20px' }}>
            {recentResults.map(r => (
              <li key={r.id} style={{ marginBottom: '10px' }}>
                <strong>{r.studentName}</strong> сдал(а) «{r.variantTitle}» с результатом <strong>{r.result.correctTasks} из {r.result.totalTasks}</strong>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}