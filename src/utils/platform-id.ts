/**
 * Platform ID Generation Utility
 * Format: 1 character type + 2 character category + 6 character alphanumeric
 * Characters: 0-9, a-z, A-Z (62 possible characters)
 */

// Type indicators (first character)
export const PLATFORM_ID_TYPES = {
  USER: 'U',
  PET: 'P', 
  ORGANISATION: 'O',
  ENTITY: 'E', // Hospital/Clinic entity
  DEVICE: 'D', // Wearable devices
  APPOINTMENT: 'A',
  TREATMENT: 'T',
  PRESCRIPTION: 'R',
  INVOICE: 'I',
  PAYMENT: 'Y'
} as const

// Category indicators (2 characters)
export const PLATFORM_ID_CATEGORIES = {
  // User categories
  OWNER: 'OW', // Pet owner
  STAFF: 'ST', // Hospital staff
  DOCTOR: 'DR', // Veterinarian
  ADMIN: 'AD', // System admin
  
  // Pet categories
  DOG: 'DG',
  CAT: 'CT',
  BIRD: 'BD',
  RABBIT: 'RB',
  OTHER_PET: 'OP',
  
  // Organisation/Entity categories
  HOSPITAL: 'HP',
  CLINIC: 'CL',
  PHARMACY: 'PH',
  STORE: 'ST',
  
  // Device categories
  GPS_TRACKER: 'GP',
  HEALTH_MONITOR: 'HM',
  ACTIVITY_TRACKER: 'AT',
  
  // Service categories
  OUTPATIENT: 'OP',
  INPATIENT: 'IP',
  SURGERY: 'SG',
  CONSULTATION: 'CN',
  EMERGENCY: 'EM'
} as const

type PlatformIdType = keyof typeof PLATFORM_ID_TYPES
type PlatformIdCategory = keyof typeof PLATFORM_ID_CATEGORIES

/**
 * Generate a random 6-character alphanumeric string
 */
function generateRandomCode(): string {
  const chars = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
  let result = ''
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

/**
 * Generate a platform ID
 * @param type - The type of entity (from PLATFORM_ID_TYPES)
 * @param category - The category of entity (from PLATFORM_ID_CATEGORIES)
 * @returns A platform ID string in format: [TYPE][CATEGORY][6-CHAR-CODE]
 */
export function generatePlatformId(
  type: PlatformIdType, 
  category: PlatformIdCategory
): string {
  const typeChar = PLATFORM_ID_TYPES[type]
  const categoryCode = PLATFORM_ID_CATEGORIES[category]
  const randomCode = generateRandomCode()
  
  return `${typeChar}${categoryCode}${randomCode}`
}

/**
 * Validate a platform ID format
 * @param platformId - The platform ID to validate
 * @returns boolean indicating if the format is valid
 */
export function validatePlatformId(platformId: string): boolean {
  if (platformId.length !== 9) return false
  
  const typeChar = platformId[0]
  const categoryCode = platformId.substring(1, 3)
  const randomCode = platformId.substring(3)
  
  // Check if type is valid
  const validTypes = Object.values(PLATFORM_ID_TYPES)
  if (!validTypes.includes(typeChar as any)) return false
  
  // Check if category is valid
  const validCategories = Object.values(PLATFORM_ID_CATEGORIES)
  if (!validCategories.includes(categoryCode as any)) return false
  
  // Check if random code contains only valid characters
  const validChars = /^[0-9a-zA-Z]{6}$/
  if (!validChars.test(randomCode)) return false
  
  return true
}

/**
 * Parse a platform ID to extract its components
 * @param platformId - The platform ID to parse
 * @returns Object containing type, category, and code components
 */
export function parsePlatformId(platformId: string) {
  if (!validatePlatformId(platformId)) {
    throw new Error('Invalid platform ID format')
  }
  
  return {
    type: platformId[0],
    category: platformId.substring(1, 3),
    code: platformId.substring(3),
    full: platformId
  }
}

// Example usage:
// generatePlatformId('USER', 'OWNER') -> 'UOWa1b2c3'
// generatePlatformId('PET', 'DOG') -> 'PDGx9y8z7'
// generatePlatformId('ENTITY', 'HOSPITAL') -> 'EHPm4n5o6'