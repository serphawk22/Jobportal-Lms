import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/Badge";
import { GraduationCap, Award, CheckCircle2, QrCode } from "lucide-react";
import Image from "next/image";

interface Props {
  params: Promise<{ certificateId: string }>;
}

export default async function VerifyCertificatePage({ params }: Props) {
  const { certificateId } = await params;

  const certificate = await db.certificate.findUnique({
    where: { certificateId },
    include: {
      user: { select: { name: true, email: true } },
      course: { select: { title: true, slug: true } },
    },
  });

  if (!certificate || certificate.revokedAt) {
    redirect("/certificates/verify?invalid=true");
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center p-4">
      <Card className="w-full max-w-lg overflow-hidden">
        {/* Verification badge */}
        <div className="flex items-center justify-center bg-green-500/10 py-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-500/20">
            <CheckCircle2 className="h-10 w-10 text-green-500" />
          </div>
        </div>

        <CardHeader className="text-center">
          <Badge variant="secondary" className="mx-auto mb-2">
            Verified Certificate
          </Badge>
          <CardTitle className="text-2xl">
            This certificate is authentic
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="rounded-2xl border bg-muted/30 p-6 text-center">
            <div className="mb-4 flex justify-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                <GraduationCap className="h-7 w-7 text-primary" />
              </div>
            </div>

            <h2 className="text-xl font-bold">{certificate.user.name}</h2>
            <p className="mt-1 text-muted-foreground">
              has successfully completed the course
            </p>
            <h3 className="mt-2 text-lg font-semibold text-primary">
              {certificate.course.title}
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Certificate ID</span>
              <p className="font-mono text-xs font-medium">{certificate.certificateId}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Issued</span>
              <p className="font-medium">
                {new Date(certificate.issuedAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
            {certificate.grade && (
              <div>
                <span className="text-muted-foreground">Grade</span>
                <p className="font-medium">{certificate.grade}</p>
              </div>
            )}
            <div>
              <span className="text-muted-foreground">Recipient</span>
              <p className="font-medium">{certificate.user.email}</p>
            </div>
          </div>

          {/* QR Code placeholder */}
          <div className="flex items-center justify-center gap-2 rounded-xl border bg-muted/30 p-4">
            <QrCode className="h-8 w-8 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              Scan to verify this certificate
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
