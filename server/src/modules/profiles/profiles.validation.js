// Shape rules for profile fields, used at sign up (auth module) and when
// editing a profile. Each returns an error message, or null when fine.
import { isCollege } from './colleges.js'

export function nameError(name) {
  return name.length >= 1 && name.length <= 50 ? null : 'Name must be 1 to 50 characters'
}

export function usernameError(username) {
  return /^[a-z0-9_]{3,20}$/.test(username)
    ? null
    : 'Username must be 3 to 20 characters: letters, numbers or _'
}

export function bioError(bio) {
  return [...bio].length <= 160 ? null : 'Bio must be 160 characters or less'
}

export function majorError(major) {
  return major.length <= 60 ? null : 'Major must be 60 characters or less'
}

export function collegeError(college) {
  return isCollege(college) ? null : 'Pick a college from the list'
}
