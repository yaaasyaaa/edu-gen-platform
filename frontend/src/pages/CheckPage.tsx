import React, { useState } from 'react'

import { Card, StatusBadge } from '@edu-gen/ui-library'

import { tasksApi } from '../api/tasksApi'

import type { AnswerRecord, TaskCheckResult } from '../types/models'

export const CheckPage: React.FC = () => {
  const [results, setResults] = useState<AnswerRecord[]>(tasksApi.getResults() || [])
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const toggle = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id))
  }

  const handleToggleCorrect = (recordId: string, taskId: string, currentStatus: boolean) => {
    const updated = tasksApi.updateStudentResult(recordId, taskId, !currentStatus)

    setResults(updated)
  }

  const formatAnswer = (detail: TaskCheckResult) => {
    if (detail.taskType === 'test' && detail.options) {
      const studentIdx = Number(detail.studentAnswer)
      const correctIdx = Number(detail.correctAnswer)

      return {
        student: detail.studentAnswer ? `${String.fromCharCode(65 + studentIdx)}. ${detail.options[studentIdx]}` : '— не ответил —',
        correct: `${String.fromCharCode(65 + correctIdx)}. ${detail.options[correctIdx]}`
      }
    }

    return {
      student: detail.studentAnswer || '— не ответил —',
      correct: String(detail.correctAnswer)
    }
  }

  return (
    <div>
      <h1>Проверка работ</h1>
      <Card title="Результаты сдачи вариантов">
        {results.length === 0 ? (
          <p style={{ color: '#94a3b8' }}>Пока нет сданных работ.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[...results].reverse().map((row) => {
              const isExpanded = expandedId === row.id
              const allCorrect = row.result.correctTasks === row.result.totalTasks

              return (
                <div key={row.id} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden', backgroundColor: 'white' }}>
                  <button
                    onClick={() => toggle(row.id)}
                    style={{
                      width: '100%', padding: '15px', background: isExpanded ? '#f8fafc' : 'white',
                      border: 'none', cursor: 'pointer', display: 'grid', gridTemplateColumns: '1fr 1fr 100px 30px',
                      gap: '10px', alignItems: 'center', textAlign: 'left', fontSize: '1rem'
                    }}
                  >
                    <strong>{row.studentName}</strong>
                    <span>{row.variantTitle}</span>
                    <span style={{ color: allCorrect ? '#166534' : '#991b1b', fontWeight: 'bold' }}>
                      {row.result.correctTasks} / {row.result.totalTasks}
                    </span>
                    <span>{isExpanded ? '▲' : '▼'}</span>
                  </button>

                  {isExpanded && (
                    <div style={{ padding: '15px', background: '#fafafa', borderTop: '1px solid #e2e8f0' }}>
                      {row.result.details.map((detail, i) => {
                        const fmt = formatAnswer(detail)

                        return (
                          <div key={detail.taskId} style={{ marginBottom: '20px', paddingBottom: '15px', borderBottom: '1px dashed #cbd5e1' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '10px' }}>
                              <p style={{ margin: 0, fontWeight: 'bold' }}>
                                {i + 1}. [{detail.taskType === 'test' ? 'Тест' : 'Теория'}] {detail.taskQuestion}
                              </p>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <StatusBadge status={detail.correct ? 'correct' : 'incorrect'} />
                                <button 
                                  onClick={() => handleToggleCorrect(row.id, detail.taskId, detail.correct)}
                                  style={{ fontSize: '0.8rem', padding: '4px 8px', cursor: 'pointer', background: 'white', border: '1px solid #cbd5e1', borderRadius: '4px', color: '#334155' }}
                                >
                                  Изменить статус
                                </button>
                              </div>
                            </div>
                            <p style={{ margin: '10px 0 5px 0' }}>
                              <strong>Ответ ученика:</strong> <span style={{ color: detail.correct ? '#166534' : '#991b1b' }}>{fmt.student}</span>
                            </p>
                            {!detail.correct && (
                              <p style={{ margin: '0 0 5px 0' }}>
                                <strong>Правильный ответ:</strong> <span style={{ color: '#166534' }}>{fmt.correct}</span>
                              </p>
                            )}
                            <p style={{ margin: '5px 0 0 0', color: '#64748b', fontSize: '0.9rem' }}>
                              💡 {detail.explanation}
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
  )
}