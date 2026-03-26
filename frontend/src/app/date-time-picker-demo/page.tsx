import DateTimePicker from "@/components/ui/date-time-picker"

export default function DemoOne() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="w-full max-w-md p-8 border rounded-lg shadow-lg">
        <h1 className="text-2xl font-bold mb-6">Date & Time Picker Demo</h1>
        <DateTimePicker />
      </div>
    </div>
  )
}
