import { Card, Button } from '@edu-gen/ui-library'

import { tasksApi } from '../api/tasksApi'

export const StatsPage: React.FC = () => {
  const results = tasksApi.getResults() || []
  
  const totalStudents = results.length
  const totalCorrect = results.reduce((sum, r) => sum + r.result.correctTasks, 0)
  const totalQuestions = results.reduce((sum, r) => sum + r.result.totalTasks, 0)
  const successRate = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0

  const handleReset = () => {
    if (window.confirm('Удалить все сгенерированные варианты и ответы студентов?')) {
      localStorage.removeItem('edu_gen_variants')
      localStorage.removeItem('edu_gen_results')
      window.location.reload()
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Статистика платформы</h1>
        <Button onClick={handleReset}>Сбросить все данные</Button>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginTop: '20px' }}>
        <Card title="Сдано вариантов">
          <span style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3b82f6' }}>{totalStudents}</span>
        </Card>
        <Card title="Правильных ответов">
          <span style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>{totalCorrect} <span style={{ fontSize: '1rem', color: '#94a3b8' }}>из {totalQuestions}</span></span>
        </Card>
        <Card title="Общий успех">
          <span style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f59e0b' }}>{successRate}%</span>
        </Card>
      </div>
    </div>
  )
}