export default function DashboardPreview() {
  return (
    <section className="py-24">

      <div className="max-w-7xl mx-auto px-6">

        <div className="text-center mb-16">

          <h2 className="text-5xl font-bold">
            Powerful Dashboard
          </h2>

          <p className="text-muted-foreground mt-4">
            Monitor all testing activities from one place
          </p>

        </div>

        <div className="border rounded-3xl p-8 bg-card">

          <div className="grid md:grid-cols-4 gap-6">

            <div className="border rounded-xl p-6">
              <h3 className="text-sm text-muted-foreground">
                Projects
              </h3>

              <p className="text-4xl font-bold mt-2">
                12
              </p>
            </div>

            <div className="border rounded-xl p-6">
              <h3 className="text-sm text-muted-foreground">
                QA Runs
              </h3>

              <p className="text-4xl font-bold mt-2">
                54
              </p>
            </div>

            <div className="border rounded-xl p-6">
              <h3 className="text-sm text-muted-foreground">
                Avg Score
              </h3>

              <p className="text-4xl font-bold mt-2">
                89
              </p>
            </div>

            <div className="border rounded-xl p-6">
              <h3 className="text-sm text-muted-foreground">
                Critical Bugs
              </h3>

              <p className="text-4xl font-bold mt-2">
                3
              </p>
            </div>

          </div>

        </div>

      </div>

    </section>
  )
}