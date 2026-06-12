export default function Testimonials() {
  return (
    <section className="py-24">

      <div className="max-w-7xl mx-auto px-6">

        <div className="text-center mb-16">

          <h2 className="text-5xl font-bold">
            Trusted By Teams
          </h2>

        </div>

        <div className="grid md:grid-cols-3 gap-6">

          <div className="border rounded-2xl p-8">
            <p>
              "Reduced testing time by 80%."
            </p>

            <h4 className="mt-4 font-semibold">
              QA Lead
            </h4>
          </div>

          <div className="border rounded-2xl p-8">
            <p>
              "AI Analysis helped detect critical bugs."
            </p>

            <h4 className="mt-4 font-semibold">
              Product Manager
            </h4>
          </div>

          <div className="border rounded-2xl p-8">
            <p>
              "Best QA platform we've used."
            </p>

            <h4 className="mt-4 font-semibold">
              Engineering Team
            </h4>
          </div>

        </div>

      </div>

    </section>
  )
}