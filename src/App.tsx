import { useEffect, useMemo, useState } from 'react'
import {
  Avatar,
  Badge,
  Button,
  Card,
  Input,
  Modal,
} from '@ui'

import './App.css'

interface User {
  id: string
  name: string
  email: string
  gender: string
  country: string
  city: string
  phone: string
  age: number
  avatar: string
}

interface RandomUser {
  login: {
    uuid: string
  }
  name: {
    first: string
    last: string
  }
  email: string
  gender: string
  location: {
    country: string
    city: string
  }
  phone: string
  dob: {
    age: number
  }
  picture: {
    large: string
  }
}

interface ApiResponse {
  results: RandomUser[]
}

const API_URL = 'https://randomuser.me/api/?results=100&seed=users-dashboard'
const PAGE_SIZE = 8

function App() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [gender, setGender] = useState('')
  const [country, setCountry] = useState('')
  const [sortAge, setSortAge] = useState('')
  const [page, setPage] = useState(1)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)

  useEffect(() => {
    async function loadUsers() {
      try {
        const response = await fetch(API_URL)

        if (!response.ok) {
          throw new Error('Ошибка загрузки')
        }

        const data: ApiResponse = await response.json()

        const formattedUsers = data.results.map(user => ({
          id: user.login.uuid,
          name: `${user.name.first} ${user.name.last}`,
          email: user.email,
          gender: user.gender,
          country: user.location.country,
          city: user.location.city,
          phone: user.phone,
          age: user.dob.age,
          avatar: user.picture.large,
        }))

        setUsers(formattedUsers)
      } catch {
        setError('Не удалось загрузить пользователей')
      } finally {
        setLoading(false)
      }
    }

    loadUsers()
  }, [])

  const countries = [...new Set(users.map(user => user.country))]

  const filteredUsers = useMemo(() => {
    return users
      .filter(user => {
        const matchesSearch =
          user.name.toLowerCase().includes(search.toLowerCase()) ||
          user.email.toLowerCase().includes(search.toLowerCase())

        const matchesGender = !gender || user.gender === gender
        const matchesCountry = !country || user.country === country

        return matchesSearch && matchesGender && matchesCountry
      })
      .sort((a, b) => {
        if (sortAge === 'asc') return a.age - b.age
        if (sortAge === 'desc') return b.age - a.age
        return 0
      })
  }, [users, search, gender, country, sortAge])

  const totalPages = Math.ceil(filteredUsers.length / PAGE_SIZE)

  const visibleUsers = filteredUsers.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  )

  function resetPage() {
    setPage(1)
  }

  if (loading) {
    return <p className="message">Загрузка пользователей...</p>
  }

  if (error) {
    return <p className="message">{error}</p>
  }

  return (
    <main className="dashboard">
      <header className="header">
        <div>
          <h1>Пользователи</h1>
          <p>Управление списком пользователей</p>
        </div>

        <Badge variant="info">
          {users.length} пользователей
        </Badge>
      </header>

      <section className="filters">
        <Input
          placeholder="Поиск по имени или email..."
          value={search}
          onChange={event => {
            setSearch(event.target.value)
            resetPage()
          }}
          fullWidth
        />

        <select
          value={gender}
          onChange={event => {
            setGender(event.target.value)
            resetPage()
          }}
        >
          <option value="">Все полы</option>
          <option value="male">Мужской</option>
          <option value="female">Женский</option>
        </select>

        <select
          value={country}
          onChange={event => {
            setCountry(event.target.value)
            resetPage()
          }}
        >
          <option value="">Все страны</option>
          {countries.map(value => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>

        <select
          value={sortAge}
          onChange={event => {
            setSortAge(event.target.value)
            resetPage()
          }}
        >
          <option value="">Без сортировки</option>
          <option value="asc">По возрастанию</option>
          <option value="desc">По убыванию</option>
        </select>
      </section>

      <p className="result-count">
        Найдено пользователей: {filteredUsers.length}
      </p>

      {visibleUsers.length > 0 ? (
        <section className="user-grid">
          {visibleUsers.map(user => (
            <Card key={user.id} padding="md">
              <div className="user-card">
                <Avatar
                  src={user.avatar}
                  name={user.name}
                  size="lg"
                />

                <div className="user-info">
                  <h3>{user.name}</h3>
                  <p>{user.email}</p>
                  <p>{user.country}, {user.city}</p>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedUser(user)}
                >
                  Подробнее
                </Button>
              </div>
            </Card>
          ))}
        </section>
      ) : (
        <p className="message">
          Пользователи не найдены
        </p>
      )}

      {totalPages > 1 && (
        <nav className="pagination">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Назад
          </Button>

          <span>{page} / {totalPages}</span>

          <Button
            variant="outline"
            size="sm"
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
          >
            Далее
          </Button>
        </nav>
      )}

      <Modal
        isOpen={selectedUser !== null}
        onClose={() => setSelectedUser(null)}
        title="Информация о пользователе"
        size="md"
      >
        {selectedUser && (
          <div className="user-details">
            <Avatar
              src={selectedUser.avatar}
              name={selectedUser.name}
              size="lg"
            />

            <h2>{selectedUser.name}</h2>

            <p><strong>Email:</strong> {selectedUser.email}</p>
            <p>
              <strong>Пол:</strong>{' '}
              {selectedUser.gender === 'male' ? 'Мужской' : 'Женский'}
            </p>
            <p><strong>Страна:</strong> {selectedUser.country}</p>
            <p><strong>Город:</strong> {selectedUser.city}</p>
            <p><strong>Телефон:</strong> {selectedUser.phone}</p>
            <p><strong>Возраст:</strong> {selectedUser.age}</p>
          </div>
        )}
      </Modal>
    </main>
  )
}

export default App