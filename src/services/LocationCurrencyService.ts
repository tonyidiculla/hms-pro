/**
 * Location Currency Service - Handles country, currency, and language data
 *
 * Provides access to location_currency master data through RPC functions
 */

import { supabase } from '@/lib/supabase'

export interface LocationCurrency {
  id: string
  country_code: string
  country_name: string
  currency_code: string
  currency_name: string
  currency_symbol: string
  language_code: string
  language_name: string
  market_markup: number
  ppp_multiplier: number
  is_active: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export interface LocationCurrencyListResponse {
  success: boolean
  data: LocationCurrency[]
  pagination?: {
    total: number
    limit: number
    offset: number
  }
  error?: string
}

export interface LocationCurrencyResponse {
  success: boolean
  data?: LocationCurrency
  message?: string
  error?: string
}

export class LocationCurrencyService {
  /**
   * Get all active location/currency records
   */
  static async getAll(activeOnly: boolean = true): Promise<LocationCurrency[]> {
    try {
      const { data, error } = await supabase.rpc('location_currency_list', {
        p_limit: 1000,
        p_offset: 0,
        p_active_only: activeOnly
      })

      if (error) {
        console.error('Error fetching location currencies:', error)
        return []
      }

      if (data?.error) {
        console.error('RPC Error:', data.error)
        return []
      }

      return data?.data || []
    } catch (error) {
      console.error('Error in getAll:', error)
      return []
    }
  }

  /**
   * Get paginated list of location/currency records
   */
  static async getList(
    limit: number = 100,
    offset: number = 0,
    activeOnly: boolean = true
  ): Promise<LocationCurrencyListResponse> {
    try {
      const { data, error } = await supabase.rpc('location_currency_list', {
        p_limit: limit,
        p_offset: offset,
        p_active_only: activeOnly
      })

      if (error) throw error

      return data
    } catch (error) {
      console.error('Error fetching location currency list:', error)
      return {
        success: false,
        data: [],
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Get location/currency by ID
   */
  static async getById(id: string): Promise<LocationCurrency | null> {
    try {
      const { data, error } = await supabase.rpc('location_currency_read', {
        p_id: id
      })

      if (error) throw error

      if (data?.error) {
        console.error('RPC Error:', data.error)
        return null
      }

      return data?.data || null
    } catch (error) {
      console.error('Error fetching location currency by ID:', error)
      return null
    }
  }

  /**
   * Get location/currency by country code
   */
  static async getByCountryCode(countryCode: string): Promise<LocationCurrency | null> {
    try {
      const { data, error } = await supabase.rpc('location_currency_by_country', {
        p_country_code: countryCode
      })

      if (error) throw error

      if (data?.error) {
        console.error('RPC Error:', data.error)
        return null
      }

      return data?.data || null
    } catch (error) {
      console.error('Error fetching location currency by country:', error)
      return null
    }
  }

  /**
   * Get all countries using a specific currency
   */
  static async getByCurrencyCode(currencyCode: string): Promise<LocationCurrency[]> {
    try {
      const { data, error } = await supabase.rpc('location_currency_by_currency', {
        p_currency_code: currencyCode
      })

      if (error) throw error

      if (data?.error) {
        console.error('RPC Error:', data.error)
        return []
      }

      return data?.data || []
    } catch (error) {
      console.error('Error fetching countries by currency:', error)
      return []
    }
  }

  /**
   * Search location/currency by term
   */
  static async search(searchTerm: string, limit: number = 50): Promise<LocationCurrency[]> {
    try {
      const { data, error } = await supabase.rpc('location_currency_search', {
        p_search_term: searchTerm,
        p_limit: limit
      })

      if (error) throw error

      if (data?.error) {
        console.error('RPC Error:', data.error)
        return []
      }

      return data?.data || []
    } catch (error) {
      console.error('Error searching location currencies:', error)
      return []
    }
  }

  /**
   * Create new location/currency record
   */
  static async create(locationCurrency: {
    country_code: string
    country_name: string
    currency_code: string
    currency_name: string
    currency_symbol: string
    language_code?: string
    language_name?: string
    market_markup?: number
    ppp_multiplier?: number
    is_active?: boolean
    sort_order?: number
  }): Promise<LocationCurrencyResponse> {
    try {
      const { data, error } = await supabase.rpc('location_currency_create', {
        p_country_code: locationCurrency.country_code,
        p_country_name: locationCurrency.country_name,
        p_currency_code: locationCurrency.currency_code,
        p_currency_name: locationCurrency.currency_name,
        p_currency_symbol: locationCurrency.currency_symbol,
        p_language_code: locationCurrency.language_code || 'en',
        p_language_name: locationCurrency.language_name || 'English',
        p_market_markup: locationCurrency.market_markup || 0,
        p_ppp_multiplier: locationCurrency.ppp_multiplier || 1.0,
        p_is_active: locationCurrency.is_active !== undefined ? locationCurrency.is_active : true,
        p_sort_order: locationCurrency.sort_order || 0
      })

      if (error) throw error

      return data
    } catch (error) {
      console.error('Error creating location currency:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Update location/currency record
   */
  static async update(
    id: string,
    updates: Partial<Omit<LocationCurrency, 'id' | 'created_at' | 'updated_at'>>
  ): Promise<LocationCurrencyResponse> {
    try {
      const { data, error } = await supabase.rpc('location_currency_update', {
        p_id: id,
        p_country_code: updates.country_code,
        p_country_name: updates.country_name,
        p_currency_code: updates.currency_code,
        p_currency_name: updates.currency_name,
        p_currency_symbol: updates.currency_symbol,
        p_language_code: updates.language_code,
        p_language_name: updates.language_name,
        p_market_markup: updates.market_markup,
        p_ppp_multiplier: updates.ppp_multiplier,
        p_is_active: updates.is_active,
        p_sort_order: updates.sort_order
      })

      if (error) throw error

      return data
    } catch (error) {
      console.error('Error updating location currency:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Delete (deactivate) location/currency record
   */
  static async delete(id: string, hardDelete: boolean = false): Promise<LocationCurrencyResponse> {
    try {
      const { data, error } = await supabase.rpc('location_currency_delete', {
        p_id: id,
        p_hard_delete: hardDelete
      })

      if (error) throw error

      return data
    } catch (error) {
      console.error('Error deleting location currency:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Get unique list of currencies (for dropdown)
   */
  static async getCurrencies(): Promise<Array<{
    code: string
    name: string
    symbol: string
  }>> {
    try {
      const allRecords = await this.getAll(true)

      // Get unique currencies
      const currencyMap = new Map<string, { code: string; name: string; symbol: string }>()

      allRecords.forEach(record => {
        if (!currencyMap.has(record.currency_code)) {
          currencyMap.set(record.currency_code, {
            code: record.currency_code,
            name: record.currency_name,
            symbol: record.currency_symbol
          })
        }
      })

      return Array.from(currencyMap.values()).sort((a, b) => a.name.localeCompare(b.name))
    } catch (error) {
      console.error('Error getting currencies:', error)
      return []
    }
  }

  /**
   * Get unique list of countries (for dropdown)
   */
  static async getCountries(): Promise<Array<{
    code: string
    name: string
  }>> {
    try {
      const allRecords = await this.getAll(true)

      return allRecords.map(record => ({
        code: record.country_code,
        name: record.country_name
      })).sort((a, b) => a.name.localeCompare(b.name))
    } catch (error) {
      console.error('Error getting countries:', error)
      return []
    }
  }

  /**
   * Get unique list of languages (for dropdown)
   */
  static async getLanguages(): Promise<Array<{
    code: string
    name: string
  }>> {
    try {
      const allRecords = await this.getAll(true)

      // Get unique languages
      const languageMap = new Map<string, { code: string; name: string }>()

      allRecords.forEach(record => {
        if (record.language_code && !languageMap.has(record.language_code)) {
          languageMap.set(record.language_code, {
            code: record.language_code,
            name: record.language_name
          })
        }
      })

      return Array.from(languageMap.values()).sort((a, b) => a.name.localeCompare(b.name))
    } catch (error) {
      console.error('Error getting languages:', error)
      return []
    }
  }
}
