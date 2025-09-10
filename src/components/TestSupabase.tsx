"use client" // only needed if you are using Next.js App Router

import { useEffect, useState } from "react"
import { supabase } from "../lib/supabaseClient"

const TestSupabase = () => {
  const [products, setProducts] = useState<any[]>([])

  useEffect(() => {
    const fetchProducts = async () => {
      const { data, error } = await supabase.from("products").select("*")
      if (error) {
        console.error("Error fetching products:", error.message)
      } else {
        setProducts(data || [])
      }
    }
    fetchProducts()
  }, [])

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Products from Supabase</h2>
      <ul>
        {products.length > 0 ? (
          products.map((p) => (
            <li key={p.id}>
              {p.name} - ${p.price}
            </li>
          ))
        ) : (
          <li>No products found.</li>
        )}
      </ul>
    </div>
  )
}

export default TestSupabase