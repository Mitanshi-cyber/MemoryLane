import { fromNodeHeaders } from 'better-auth/node'
import { auth } from '../config/auth.js'
import { HttpError } from './httpError.js'

export async function requireAuth(req, res, next) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    })

    if (!session?.user?.id) {
      throw new HttpError(401, 'UNAUTHENTICATED', 'Sign in to continue.')
    }

    req.user = session.user
    req.authSession = session.session
    next()
  } catch (error) {
    next(error)
  }
}
