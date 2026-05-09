import http from 'k6/http'
import { check, sleep } from 'k6'
import { SharedArray } from 'k6/data'
import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js'

const pets = new SharedArray('pets', function () {
  return JSON.parse(open('../data/pets.json'))
})

export const options = {
  stages: [
    { duration: '10s', target: 5 },
    { duration: '30s', target: 5 },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed: ['rate<0.05'],
  },
}

const BASE_URL = __ENV.BASE_URL || 'https://petstore.swagger.io/v2'
const API_KEY = __ENV.API_KEY || 'special-key'

const headers = { 'Content-Type': 'application/json' }

export default function () {
  const pet = pets[(__VU - 1) % pets.length]

  // Create pet
  const createRes = http.post(
    `${BASE_URL}/pet`,
    JSON.stringify({
      id: pet.id,
      category: { id: pet.id, name: 'dog' },
      name: pet.name,
      photoUrls: ['string'],
      tags: [{ id: pet.id, name: pet.tag }],
      status: 'available',
    }),
    { headers }
  )
  check(createRes, {
    'POST /pet - status 200': (r) => r.status === 200,
    'POST /pet - response time < 2s': (r) => r.timings.duration < 2000,
  })

  sleep(0.5)

  // Get pet by id
  const getRes = http.get(`${BASE_URL}/pet/${pet.id}`)
  check(getRes, {
    'GET /pet/:id - status 200': (r) => r.status === 200,
    'GET /pet/:id - response time < 2s': (r) => r.timings.duration < 2000,
  })

  sleep(0.5)

  // Update pet
  const updateRes = http.put(
    `${BASE_URL}/pet`,
    JSON.stringify({
      id: pet.id,
      category: { id: pet.id, name: 'dog' },
      name: pet.name + '_updated',
      photoUrls: ['string'],
      tags: [{ id: pet.id, name: pet.tag }],
      status: 'sold',
    }),
    { headers }
  )
  check(updateRes, {
    'PUT /pet - status 200': (r) => r.status === 200,
    'PUT /pet - response time < 2s': (r) => r.timings.duration < 2000,
  })

  sleep(0.5)

  // Delete pet
  const deleteRes = http.del(`${BASE_URL}/pet/${pet.id}`, null, {
    headers: { 'api-key': API_KEY },
  })
  check(deleteRes, {
    'DELETE /pet/:id - status 200': (r) => r.status === 200,
    'DELETE /pet/:id - response time < 2s': (r) => r.timings.duration < 2000,
  })

  sleep(0.5)
}

export function handleSummary(data) {
  return {
    'reports/report.html': htmlReport(data),
  }
}
