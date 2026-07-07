import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const DeviceSetupInstructions = ({ apiDomain }) => (
  <Card className="mt-6 border-blue-200 bg-blue-50/50">
    <CardHeader>
      <CardTitle className="text-base">Next steps on the physical device</CardTitle>
    </CardHeader>
    <CardContent>
      <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
        <li>Menu → Comm → Cloud Server Setting (or ADMS)</li>
        <li>
          Server Address:{" "}
          <strong className="text-foreground">
            {apiDomain || "your-api-domain.com"}
          </strong>
        </li>
        <li>Server Port: 80 (production) or 3000 (local test)</li>
        <li>Enable ADMS / Cloud Server</li>
        <li>Save and reboot device</li>
        <li>Device will appear as &quot;Online&quot; here within ~2 minutes</li>
      </ol>
      <p className="mt-4 text-xs text-muted-foreground">
        On device: set each user&apos;s User ID to the employee&apos;s{" "}
        <strong>Employee ID</strong> from HRMS (e.g. 00001). Then enroll
        fingerprint/face for each user.
      </p>
      <p className="mt-2 text-xs text-muted-foreground">
        If the device goes offline, punches are stored on the device. When
        network returns, the server automatically requests buffered logs. You
        can also use <strong>Sync Offline Logs</strong> on the device detail
        page.
      </p>
    </CardContent>
  </Card>
);

export default DeviceSetupInstructions;
