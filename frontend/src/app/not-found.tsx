import { Error404 } from "@/components/404-not-found"

export default function NotFound() {
  return (
    <Error404
      postcardImage="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/attachments/gen-images/public/statue-of-liberty-oil-pastel-MndxxUm4uk78xLAAKqtCFXH2HmNn0h.jpg"
      postcardAlt="Event Flow - Discover Amazing Events"
      curvedTextTop="Event Flow"
      curvedTextBottom="Discover Amazing Events"
      heading = "(404) Looks like the page you're looking for got lost somewhere."
      subtext = "But hey — in New York, even the unexpected detours lead somewhere."
      backButtonLabel = "Back to Home"
      backButtonHref="/"
    />
  )
}
