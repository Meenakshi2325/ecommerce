import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center animate-fade-in">
      <div className="text-8xl font-extrabold text-gray-100 dark:text-gray-800 select-none mb-4">404</div>
      <h1 className="text-3xl font-bold mb-3">Page not found</h1>
      <p className="text-gray-500 dark:text-gray-400 max-w-sm mb-8">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <div className="flex gap-4">
        <Link to="/" className="btn-primary px-8 py-3">
          Go Home
        </Link>
        <Link to="/shop" className="btn-secondary px-8 py-3">
          Browse Shop
        </Link>
      </div>
    </div>
  )
}
