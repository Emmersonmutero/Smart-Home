import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { name, email, password } = await request.json()

    // In a real application, you would:
    // 1. Validate the input
    // 2. Check if the user already exists in your database
    // 3. Hash the password
    // 4. Create a new user in your database

    // For this example, we'll just return a dummy user
    const user = {
      id: '123',
      name,
      email,
    }

    return NextResponse.json({ user })
  } catch (error) {
    return NextResponse.json({ error: 'An unexpected error occurred.' }, { status: 500 })
  }
}
