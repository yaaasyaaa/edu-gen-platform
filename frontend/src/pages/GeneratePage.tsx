import React, { useState } from 'react'

import { Card, Button } from '@edu-gen/ui-library'
import { Link } from 'react-router-dom'

import { tasksApi } from '../api/tasksApi'

import type { Variant } from '../types/models'

export const GeneratePage: React.FC = () => {
  const allTasks = tasksApi.getAllTasks()
  
  // Режим: 'random' (авто) или 'manual' (ручной)
  const [mode, setMode] = useState<'random' | 'manual'>('random')
  
  // Стейты для ручного режима
  const testTasks = allTasks.filter(t => t.type === 'test')
  const theoryTasks = allTasks.filter(t => t.type === 'theory')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  
  // Общие стейты
  const [title, setTitle] = useState('Контрольная работа №1')
  const [randomCount, setRandomCount] = useState<number>(5)
  
  // Результат создания
  const [createdVariant, setCreatedVariant] = useState<Variant | null>(null)

  const toggleTask = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    )
  }

  const handleCreateManual = () => {
    if (selectedIds.length === 0) return alert('Выберите хотя бы одно задание!')
    const variant = tasksApi.createVariant(title, selectedIds)

    setCreatedVariant(variant)
    setSelectedIds([])
  }

  const handleCreateRandom = () => {
    if (randomCount < 1) return alert('Количество заданий должно быть больше 0')
    const variant = tasksApi.generateRandomVariant(title, randomCount)

    setCreatedVariant(variant)
  }

  const renderTaskList = (tasks: typeof allTasks, titleStr: string) => (
    <Card title={titleStr}>
      <div style={{ maxHeight: '400px', overflowY: 'auto', paddingRight: '10px' }}>
        {tasks.map(task => (
          <div key={task.id} style={{ padding: '10px', borderBottom: '1px solid #e2e8f0', display: 'flex', gap: '10px' }}>
            <input
              type="checkbox"
              checked={selectedIds.includes(task.id)}
              onChange={() => toggleTask(task.id)}
              style={{ width: '20px', height: '20px', marginTop: '5px' }}
            />
            <div>
              <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 'bold' }}>[{task.topic}]</span>
              <p style={{ margin: '5px 0 0 0' }}>{task.question}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )

  return (
    <div>
      <h1>Конструктор вариантов</h1>

      {/* Переключатель режимов */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
        <button
          onClick={() => { setMode('random'); setCreatedVariant(null) }}
          style={{
            padding: '12px 24px', borderRadius: '8px', border: 'none', cursor: 'pointer',
            background: mode === 'random' ? '#3b82f6' : '#e2e8f0',
            color: mode === 'random' ? 'white' : '#334155', fontWeight: 'bold', fontSize: '1rem'
          }}
        >
          🎲 Автоматическая генерация
        </button>
        <button
          onClick={() => { setMode('manual'); setCreatedVariant(null) }}
          style={{
            padding: '12px 24px', borderRadius: '8px', border: 'none', cursor: 'pointer',
            background: mode === 'manual' ? '#3b82f6' : '#e2e8f0',
            color: mode === 'manual' ? 'white' : '#334155', fontWeight: 'bold', fontSize: '1rem'
          }}
        >
          ✍️ Ручной выбор заданий
        </button>
      </div>

      {/* Если выбран автоматический режим */}
      {mode === 'random' ? (
        <div style={{ maxWidth: '500px' }}>
          <Card title="Настройки случайного варианта">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <label>
                Название варианта:
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  style={{ marginTop: '8px' }}
                />
              </label>
              <label>
                Количество заданий (от 1 до {allTasks.length}):
                <input
                  type="number"
                  min="1"
                  max={allTasks.length}
                  value={randomCount}
                  onChange={e => setRandomCount(Number(e.target.value))}
                  style={{ marginTop: '8px' }}
                />
              </label>
              <Button onClick={handleCreateRandom}>Сгенерировать случайный вариант</Button>
            </div>
          </Card>
        </div>
      ) : (
        /* Если выбран ручной режим */
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            {renderTaskList(testTasks, 'Тесты (с вариантами)')}
            {renderTaskList(theoryTasks, 'Теория (текстовый ввод)')}
          </div>

          <Card title="Параметры варианта">
            <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-end' }}>
              <label style={{ flex: 1 }}>
                Название варианта:
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  style={{ marginTop: '5px' }}
                />
              </label>
              <div>
                <p style={{ margin: '0 0 10px 0', fontWeight: 'bold' }}>Выбрано: {selectedIds.length}</p>
                <Button onClick={handleCreateManual}>Сформировать вариант</Button>
              </div>
            </div>
          </Card>
        </>
      )}

      {/* Результат создания */}
      {createdVariant && (
        <div style={{ marginTop: '30px', padding: '20px', backgroundColor: '#dcfce7', borderRadius: '12px', border: '1px solid #86efac' }}>
          <h3 style={{ marginTop: 0, color: '#166534' }}>Вариант успешно создан!</h3>
          <p style={{ fontSize: '1rem', margin: 0 }}>
            Ссылка для студентов:<br />
            <Link to={`/task/${createdVariant.id}`} target="_blank" style={{ color: '#166534', fontWeight: 'bold', wordBreak: 'break-all', fontSize: '1.1rem' }}>
              /task/{createdVariant.id}
            </Link>
          </p>
        </div>
      )}
    </div>
  )
}