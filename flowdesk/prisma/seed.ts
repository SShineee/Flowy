import {
  PrismaClient,
  Prisma,
  type User,
  type WorkflowStep,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const PASSWORD = "password123";

const now = new Date();
const daysAgo = (d: number, hourOffset = 0) =>
  new Date(now.getTime() - d * 24 * 3600_000 + hourOffset * 3600_000);

async function main() {
  console.log("🌱 Seeding FlowDesk demo data...");

  // ── Clean slate (FK order) ─────────────────────────────────
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.requestStep.deleteMany();
  await prisma.request.deleteMany();
  await prisma.formTemplate.deleteMany();
  await prisma.workflowStep.deleteMany();
  await prisma.workflow.deleteMany();
  await prisma.user.deleteMany();
  await prisma.department.deleteMany();
  await prisma.organization.deleteMany();

  // ── Organization (demo tenant) ─────────────────────────────
  const org = await prisma.organization.create({
    data: { name: "PT FlowDesk Demo", slug: "flowdesk-demo" },
  });
  console.log(`🏛️  Organisasi demo dibuat: ${org.name}`);

  // ── Departments ────────────────────────────────────────────
  const deptNames = ["Engineering", "Finance", "Operations", "HR", "Marketing"];
  const departments = new Map<string, { id: string }>();
  for (const name of deptNames) {
    departments.set(
      name,
      await prisma.department.create({
        data: { name, organizationId: org.id },
      })
    );
  }
  console.log(`🏢 ${deptNames.length} departemen dibuat`);

  const passwordHash = await bcrypt.hash(PASSWORD, 10);

  // ── Users (10) ─────────────────────────────────────────────
  const admin = await prisma.user.create({
    data: {
      name: "Rina Wijaya",
      email: "admin@flowdesk.id",
      passwordHash,
      role: "ADMIN",
      organizationId: org.id,
      departmentId: departments.get("Operations")!.id,
    },
  });
  const hrApprover = await prisma.user.create({
    data: {
      name: "Siti Rahayu",
      email: "hr@flowdesk.id",
      passwordHash,
      role: "APPROVER",
      organizationId: org.id,
      departmentId: departments.get("HR")!.id,
    },
  });
  const financeApprover = await prisma.user.create({
    data: {
      name: "Hendra Gunawan",
      email: "finance@flowdesk.id",
      passwordHash,
      role: "APPROVER",
      organizationId: org.id,
      departmentId: departments.get("Finance")!.id,
    },
  });
  const manager = await prisma.user.create({
    data: {
      name: "Bambang Prasetyo",
      email: "manager@flowdesk.id",
      passwordHash,
      role: "APPROVER",
      organizationId: org.id,
      departmentId: departments.get("Engineering")!.id,
    },
  });

  const requesterSeed: { name: string; email: string; dept: string }[] = [
    { name: "Budi Santoso", email: "budi@flowdesk.id", dept: "Engineering" },
    { name: "Sari Dewanti", email: "sari@flowdesk.id", dept: "Marketing" },
    { name: "Andi Kurniawan", email: "andi@flowdesk.id", dept: "Operations" },
    { name: "Dewi Lestari", email: "dewi@flowdesk.id", dept: "Finance" },
    { name: "Reza Pratama", email: "reza@flowdesk.id", dept: "Engineering" },
    { name: "Nina Marlina", email: "nina@flowdesk.id", dept: "HR" },
  ];

  const requesters: User[] = [];
  for (const r of requesterSeed) {
    requesters.push(
      await prisma.user.create({
        data: {
          name: r.name,
          email: r.email,
          passwordHash,
          role: "REQUESTER",
          organizationId: org.id,
          departmentId: departments.get(r.dept)!.id,
          managerId: manager.id, // semua requester lapor ke Bambang
        },
      })
    );
  }
  console.log("👤 10 pengguna dibuat");

  // ── Workflows ──────────────────────────────────────────────

  // 1. Purchase Request — 3 langkah (langkah 2 kondisional amount > 5jt)
  const purchaseWf = await prisma.workflow.create({
    data: {
      name: "Purchase Request",
      description:
        "Persetujuan pembelian barang/jasa. Pembelian di atas Rp5.000.000 perlu persetujuan Finance.",
      createdById: admin.id,
      organizationId: org.id,
      formTemplate: {
        create: {
          fields: [
            { name: "item_name", label: "Nama Barang", type: "text", required: true },
            { name: "quantity", label: "Jumlah", type: "number", required: true },
            { name: "amount", label: "Total Biaya (Rp)", type: "number", required: true },
            { name: "vendor", label: "Vendor", type: "text", required: false },
            { name: "justification", label: "Justifikasi", type: "textarea", required: true },
            { name: "attachment", label: "Lampiran", type: "file", required: false },
          ] as unknown as Prisma.InputJsonValue,
        },
      },
      steps: {
        create: [
          { stepOrder: 1, approverType: "DIRECT_MANAGER", slaHours: 24 },
          {
            stepOrder: 2,
            approverType: "SPECIFIC_USER",
            approverId: financeApprover.id,
            slaHours: 48,
            conditionField: "amount",
            conditionOperator: "GT",
            conditionValue: "5000000",
          },
          {
            stepOrder: 3,
            approverType: "ROLE",
            approverRole: "ADMIN",
            slaHours: 24,
          },
        ],
      },
    },
    include: { steps: { orderBy: { stepOrder: "asc" } } },
  });

  // 2. Leave Request — 2 langkah
  const leaveWf = await prisma.workflow.create({
    data: {
      name: "Leave Request",
      description: "Pengajuan cuti karyawan: atasan langsung lalu HR.",
      createdById: admin.id,
      organizationId: org.id,
      formTemplate: {
        create: {
          fields: [
            {
              name: "leave_type",
              label: "Jenis Cuti",
              type: "select",
              required: true,
              options: ["Annual", "Sick", "Personal", "Maternity"],
            },
            { name: "start_date", label: "Tanggal Mulai", type: "date", required: true },
            { name: "end_date", label: "Tanggal Selesai", type: "date", required: true },
            { name: "reason", label: "Alasan", type: "textarea", required: false },
          ] as unknown as Prisma.InputJsonValue,
        },
      },
      steps: {
        create: [
          { stepOrder: 1, approverType: "DIRECT_MANAGER", slaHours: 24 },
          {
            stepOrder: 2,
            approverType: "SPECIFIC_USER",
            approverId: hrApprover.id,
            slaHours: 24,
          },
        ],
      },
    },
    include: { steps: { orderBy: { stepOrder: "asc" } } },
  });

  // 3. Budget Approval — 3 langkah (langkah 3 kondisional budget_amount > 50jt)
  const budgetWf = await prisma.workflow.create({
    data: {
      name: "Budget Approval",
      description:
        "Persetujuan anggaran proyek. Anggaran di atas Rp50.000.000 perlu persetujuan Admin.",
      createdById: admin.id,
      organizationId: org.id,
      formTemplate: {
        create: {
          fields: [
            { name: "project_name", label: "Nama Proyek", type: "text", required: true },
            { name: "budget_amount", label: "Total Anggaran (Rp)", type: "number", required: true },
            { name: "period", label: "Periode", type: "text", required: true },
            { name: "breakdown", label: "Rincian Anggaran", type: "textarea", required: true },
            { name: "supporting_doc", label: "Dokumen Pendukung", type: "file", required: false },
          ] as unknown as Prisma.InputJsonValue,
        },
      },
      steps: {
        create: [
          { stepOrder: 1, approverType: "DIRECT_MANAGER", slaHours: 24 },
          {
            stepOrder: 2,
            approverType: "SPECIFIC_USER",
            approverId: financeApprover.id,
            slaHours: 48,
          },
          {
            stepOrder: 3,
            approverType: "ROLE",
            approverRole: "ADMIN",
            slaHours: 72,
            conditionField: "budget_amount",
            conditionOperator: "GT",
            conditionValue: "50000000",
          },
        ],
      },
    },
    include: { steps: { orderBy: { stepOrder: "asc" } } },
  });

  console.log("🔀 3 workflow dibuat");

  // ── Request generation helpers ─────────────────────────────

  type Wf = typeof purchaseWf;

  function applies(step: WorkflowStep, formData: Record<string, unknown>) {
    if (!step.conditionField || !step.conditionOperator) return true;
    const a = Number(formData[step.conditionField]);
    const b = Number(step.conditionValue);
    switch (step.conditionOperator) {
      case "GT":
        return a > b;
      case "LT":
        return a < b;
      case "GTE":
        return a >= b;
      case "LTE":
        return a <= b;
      case "EQ":
        return a === b;
      default:
        return false;
    }
  }

  function resolveAssignee(step: WorkflowStep, requester: User): string {
    if (step.approverType === "SPECIFIC_USER" && step.approverId)
      return step.approverId;
    if (step.approverType === "DIRECT_MANAGER")
      return requester.managerId ?? admin.id;
    if (step.approverType === "ROLE") {
      if (step.approverRole === "ADMIN") return admin.id;
      return manager.id;
    }
    return admin.id;
  }

  type Scenario = "approved" | "rejected" | "pending1" | "inprogress2";

  async function createSeedRequest(opts: {
    wf: Wf;
    requester: User;
    title: string;
    formData: Record<string, unknown>;
    scenario: Scenario;
    ageDays: number;
    rejectComment?: string;
  }) {
    const { wf, requester, title, formData, scenario, ageDays } = opts;
    const createdAt = daysAgo(ageDays);
    const applicable = wf.steps.filter((s) => applies(s, formData));
    const skipped = wf.steps.filter((s) => !applies(s, formData));

    const requestStatus =
      scenario === "approved"
        ? "APPROVED"
        : scenario === "rejected"
          ? "REJECTED"
          : "PENDING";

    // Index (within applicable steps) that is currently pending / was rejected.
    const stopIndex =
      scenario === "pending1"
        ? 0
        : scenario === "inprogress2"
          ? Math.min(1, applicable.length - 1)
          : scenario === "rejected"
            ? Math.min(1, applicable.length - 1)
            : applicable.length; // approved: none pending

    const currentStepOrder =
      scenario === "approved"
        ? applicable[applicable.length - 1]?.stepOrder ?? 1
        : applicable[stopIndex]?.stepOrder ?? 1;

    const request = await prisma.request.create({
      data: {
        title,
        workflowId: wf.id,
        organizationId: org.id,
        requesterId: requester.id,
        status: requestStatus,
        formData: formData as Prisma.InputJsonValue,
        currentStepOrder,
        createdAt,
        updatedAt: daysAgo(ageDays, applicable.length + 1),
      },
    });

    // SKIPPED records for non-applicable conditional steps.
    for (const s of skipped) {
      await prisma.requestStep.create({
        data: {
          requestId: request.id,
          workflowStepId: s.id,
          status: "SKIPPED",
          actionAt: createdAt,
          comment: "Dilewati otomatis (kondisi tidak terpenuhi)",
          createdAt,
        },
      });
    }

    for (let i = 0; i < applicable.length; i++) {
      const step = applicable[i];
      const assigneeId = resolveAssignee(step, requester);

      if (scenario === "approved" || i < stopIndex) {
        await prisma.requestStep.create({
          data: {
            requestId: request.id,
            workflowStepId: step.id,
            assigneeId,
            status: "APPROVED",
            comment: "Disetujui.",
            actionAt: daysAgo(ageDays, (i + 1) * 5),
            createdAt: daysAgo(ageDays, i * 5),
          },
        });
      } else if (scenario === "rejected" && i === stopIndex) {
        await prisma.requestStep.create({
          data: {
            requestId: request.id,
            workflowStepId: step.id,
            assigneeId,
            status: "REJECTED",
            comment: opts.rejectComment ?? "Ditolak — tidak sesuai kebijakan.",
            actionAt: daysAgo(ageDays, (i + 1) * 5),
            createdAt: daysAgo(ageDays, i * 5),
          },
        });
        break; // langkah setelah penolakan tidak pernah dibuat
      } else if (i === stopIndex) {
        // pending1 / inprogress2 — the active pending step
        await prisma.requestStep.create({
          data: {
            requestId: request.id,
            workflowStepId: step.id,
            assigneeId,
            status: "PENDING",
            createdAt: daysAgo(ageDays, i * 5),
          },
        });
        break; // langkah berikutnya belum dibuat (sesuai perilaku engine)
      }
    }

    return request;
  }

  // ── 20 requests dengan konteks bisnis Indonesia ────────────
  const [budi, sari, andi, dewi, reza, nina] = requesters;

  const seedRequests: Parameters<typeof createSeedRequest>[0][] = [
    // ── 7 fully approved ──
    {
      wf: purchaseWf, requester: budi, scenario: "approved", ageDays: 28,
      title: "Pengadaan 3 laptop developer",
      formData: { item_name: "Laptop Lenovo ThinkPad X1", quantity: 3, amount: 60_000_000, vendor: "PT Sinar Komputindo", justification: "Penggantian laptop tim backend yang sudah berusia 5 tahun." },
    },
    {
      wf: leaveWf, requester: sari, scenario: "approved", ageDays: 25,
      title: "Cuti tahunan liburan keluarga",
      formData: { leave_type: "Annual", start_date: "2026-05-25", end_date: "2026-05-29", reason: "Liburan keluarga ke Yogyakarta." },
    },
    {
      wf: budgetWf, requester: andi, scenario: "approved", ageDays: 24,
      title: "Anggaran perawatan gudang Cikarang",
      formData: { project_name: "Maintenance Gudang Cikarang", budget_amount: 35_000_000, period: "Q3 2026", breakdown: "Perbaikan atap 20jt, pengecatan 10jt, instalasi listrik 5jt." },
    },
    {
      wf: purchaseWf, requester: dewi, scenario: "approved", ageDays: 22,
      title: "Lisensi software akuntansi",
      formData: { item_name: "Lisensi Accurate Online", quantity: 5, amount: 4_500_000, vendor: "CV Mitra Solusi", justification: "Perpanjangan lisensi tahunan tim Finance." },
    },
    {
      wf: leaveWf, requester: reza, scenario: "approved", ageDays: 20,
      title: "Cuti sakit demam berdarah",
      formData: { leave_type: "Sick", start_date: "2026-05-22", end_date: "2026-05-26", reason: "Rawat inap DBD, surat dokter terlampir." },
    },
    {
      wf: budgetWf, requester: sari, scenario: "approved", ageDays: 18,
      title: "Anggaran kampanye digital semester 2",
      formData: { project_name: "Kampanye Digital H2 2026", budget_amount: 85_000_000, period: "Jul–Des 2026", breakdown: "Ads sosial media 50jt, KOL 25jt, produksi konten 10jt." },
    },
    {
      wf: purchaseWf, requester: nina, scenario: "approved", ageDays: 16,
      title: "Pengadaan ATK kantor bulanan",
      formData: { item_name: "Paket ATK bulanan", quantity: 1, amount: 2_750_000, vendor: "Toko Sumber Jaya", justification: "Kebutuhan rutin ATK seluruh departemen bulan Juni." },
    },

    // ── 3 rejected ──
    {
      wf: purchaseWf, requester: reza, scenario: "rejected", ageDays: 15,
      title: "Pembelian kursi gaming untuk ruang kerja",
      formData: { item_name: "Kursi gaming Secretlab", quantity: 4, amount: 32_000_000, vendor: "Tokopedia", justification: "Meningkatkan kenyamanan kerja tim." },
      rejectComment: "Anggaran furnitur belum tersedia kuartal ini. Ajukan ulang di Q4.",
    },
    {
      wf: leaveWf, requester: andi, scenario: "rejected", ageDays: 12,
      title: "Cuti pribadi akhir bulan",
      formData: { leave_type: "Personal", start_date: "2026-06-29", end_date: "2026-07-03", reason: "Urusan keluarga." },
      rejectComment: "Bentrok dengan periode closing bulanan. Mohon geser jadwal.",
    },
    {
      wf: budgetWf, requester: budi, scenario: "rejected", ageDays: 10,
      title: "Anggaran upgrade server on-premise",
      formData: { project_name: "Upgrade Server Rack A", budget_amount: 120_000_000, period: "Q3 2026", breakdown: "2 server baru 90jt, UPS 20jt, instalasi 10jt." },
      rejectComment: "Arah perusahaan ke cloud — ajukan proposal migrasi cloud sebagai gantinya.",
    },

    // ── 5 pending on first step ──
    {
      wf: purchaseWf, requester: budi, scenario: "pending1", ageDays: 4,
      title: "Pengadaan monitor eksternal tim QA",
      formData: { item_name: "Monitor Dell 27 inch", quantity: 6, amount: 21_000_000, vendor: "PT Sinar Komputindo", justification: "Tim QA butuh dual monitor untuk pengujian regresi." },
    },
    {
      wf: leaveWf, requester: dewi, scenario: "pending1", ageDays: 3,
      title: "Cuti melahirkan",
      formData: { leave_type: "Maternity", start_date: "2026-08-01", end_date: "2026-10-31", reason: "Persiapan persalinan anak pertama." },
    },
    {
      wf: budgetWf, requester: sari, scenario: "pending1", ageDays: 2,
      title: "Anggaran event peluncuran produk",
      formData: { project_name: "Launch Event Produk X", budget_amount: 45_000_000, period: "Agustus 2026", breakdown: "Venue 20jt, catering 15jt, dokumentasi 10jt." },
    },
    {
      wf: purchaseWf, requester: nina, scenario: "pending1", ageDays: 1,
      title: "Pembelian alat tes kesehatan karyawan",
      formData: { item_name: "Paket medical check-up kit", quantity: 50, amount: 12_500_000, vendor: "Kimia Farma", justification: "Program kesehatan tahunan karyawan." },
    },
    {
      wf: leaveWf, requester: budi, scenario: "pending1", ageDays: 0,
      title: "Cuti tahunan Idul Adha",
      formData: { leave_type: "Annual", start_date: "2026-06-26", end_date: "2026-06-30", reason: "Mudik ke Surabaya." },
    },

    // ── 5 in-progress (step 1 approved, pending step 2) ──
    {
      wf: purchaseWf, requester: andi, scenario: "inprogress2", ageDays: 8,
      title: "Pengadaan forklift bekas gudang",
      formData: { item_name: "Forklift Toyota 2.5 ton (bekas)", quantity: 1, amount: 95_000_000, vendor: "PT Alat Berat Nusantara", justification: "Forklift lama rusak total, operasional gudang terganggu." },
    },
    {
      wf: budgetWf, requester: reza, scenario: "inprogress2", ageDays: 7,
      title: "Anggaran pelatihan Kubernetes tim infra",
      formData: { project_name: "Training K8s CKA", budget_amount: 28_000_000, period: "Juli 2026", breakdown: "Biaya kursus 4 orang 24jt, ujian sertifikasi 4jt." },
    },
    {
      wf: leaveWf, requester: nina, scenario: "inprogress2", ageDays: 6,
      title: "Cuti pribadi mengurus dokumen rumah",
      formData: { leave_type: "Personal", start_date: "2026-06-18", end_date: "2026-06-19", reason: "Pengurusan AJB dan balik nama sertifikat." },
    },
    {
      wf: purchaseWf, requester: sari, scenario: "inprogress2", ageDays: 5,
      title: "Produksi merchandise pameran",
      formData: { item_name: "Paket merchandise (kaos, tumbler, stiker)", quantity: 500, amount: 27_500_000, vendor: "CV Kreasi Promosindo", justification: "Merchandise untuk booth pameran teknologi Jakarta." },
    },
    {
      wf: budgetWf, requester: dewi, scenario: "inprogress2", ageDays: 5,
      title: "Anggaran audit eksternal tahunan",
      formData: { project_name: "Audit Laporan Keuangan FY2025", budget_amount: 65_000_000, period: "Q3 2026", breakdown: "Jasa KAP 55jt, akomodasi auditor 10jt." },
    },
  ];

  for (const req of seedRequests) {
    await createSeedRequest(req);
  }
  console.log(
    "📄 20 request dibuat (7 approved, 3 rejected, 5 pending langkah 1, 5 in-progress langkah 2)"
  );

  // ── Notifications & audit samples ──────────────────────────
  await prisma.notification.createMany({
    data: [
      {
        userId: manager.id,
        organizationId: org.id,
        type: "APPROVAL_REQUESTED",
        title: "Permintaan baru menunggu persetujuan",
        message: "Beberapa permintaan menunggu tindakan Anda di antrean.",
        linkUrl: "/approvals",
      },
      {
        userId: financeApprover.id,
        organizationId: org.id,
        type: "APPROVAL_REQUESTED",
        title: "Permintaan sampai di langkah Anda",
        message: "Ada permintaan in-progress yang menunggu persetujuan Finance.",
        linkUrl: "/approvals",
      },
      {
        userId: budi.id,
        organizationId: org.id,
        type: "REQUEST_REJECTED",
        title: "Permintaan ditolak",
        message:
          'Permintaan "Anggaran upgrade server on-premise" ditolak. Lihat komentar untuk detail.',
        linkUrl: "/requests",
      },
    ],
  });

  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      organizationId: org.id,
      action: "SEED",
      entityType: "System",
      entityId: "seed",
      metadata: { note: "Demo data seeded", at: now.toISOString() },
    },
  });

  console.log("✅ Seed selesai.\n");
  console.log(`Akun demo (semua password: ${PASSWORD}):`);
  console.log("  admin@flowdesk.id    — ADMIN   (Rina Wijaya)");
  console.log("  manager@flowdesk.id  — APPROVER (Bambang Prasetyo, atasan semua requester)");
  console.log("  finance@flowdesk.id  — APPROVER (Hendra Gunawan)");
  console.log("  hr@flowdesk.id       — APPROVER (Siti Rahayu)");
  console.log("  budi@ sari@ andi@ dewi@ reza@ nina@flowdesk.id — REQUESTER");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
