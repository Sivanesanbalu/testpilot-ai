export default function Stats() {
  return (
    <section className="pb-24">

      <div className="max-w-6xl mx-auto px-6">

        <div className="grid md:grid-cols-3 gap-6">

          <div className="border rounded-2xl p-8">
            <h2 className="text-5xl font-bold">
              5000+
            </h2>

            <p className="mt-2 text-muted-foreground">
              QA Runs
            </p>
          </div>

          <div className="border rounded-2xl p-8">
            <h2 className="text-5xl font-bold">
              100+
            </h2>

            <p className="mt-2 text-muted-foreground">
              Projects Tested
            </p>
          </div>

          <div className="border rounded-2xl p-8">
            <h2 className="text-5xl font-bold">
              95%
            </h2>

            <p className="mt-2 text-muted-foreground">
              Automation Rate
            </p>
          </div>

        </div>

      </div>

    </section>
  )
}