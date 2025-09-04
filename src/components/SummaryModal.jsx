import {
  Modal,
  Stack,
  Text,
  Table,
  Divider,
  Group,
  Badge,
} from "@mantine/core";
import dayjs from "dayjs";
import { useGame } from "../context/GameContext";

const fmt = (n) =>
  new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(n);

export default function SummaryModal() {
  const { summaryOpen, setSummaryOpen, orders, balance, start, end } =
    useGame();
  const rows = orders.map((o, idx) => (
    <tr key={idx}>
      <td>{dayjs.unix(o.time).format("HH:mm:ss")}</td>
      <td>
        <Badge variant="light" color={o.side === "BUY" ? "green" : "red"}>
          {o.side}
        </Badge>
      </td>
      <td>${fmt(o.price)}</td>
      <td>{o.qty}</td>
      <td style={{ color: (o.pnl ?? 0) >= 0 ? "green" : "red" }}>
        {o.pnl != null ? (o.pnl >= 0 ? "+" : "") + `$${fmt(o.pnl)}` : "-"}
      </td>
    </tr>
  ));
  const realized = orders
    .filter((o) => o.side === "SELL")
    .reduce((s, o) => s + (o.pnl ?? 0), 0);

  return (
    <Modal
      opened={summaryOpen}
      onClose={() => setSummaryOpen(false)}
      title="End of Day Summary"
      size="lg"
    >
      <Stack>
        <Text size="sm" color="dimmed">
          {start.format("MMM D, YYYY")} — Session {start.format("HH:mm")} to{" "}
          {end.format("HH:mm")}
        </Text>
        <Table striped highlightOnHover>
          <thead>
            <tr>
              <th>Time</th>
              <th>Side</th>
              <th>Price</th>
              <th>Qty</th>
              <th>PnL</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows
            ) : (
              <tr>
                <td colSpan={5}>
                  <Text align="center" color="dimmed">
                    No trades today
                  </Text>
                </td>
              </tr>
            )}
          </tbody>
        </Table>
        <Divider />
        <Group position="apart">
          <Text>
            Realized PnL:{" "}
            <b style={{ color: realized >= 0 ? "green" : "red" }}>
              {realized >= 0 ? "+" : ""}${fmt(realized)}
            </b>
          </Text>
          <Text>
            Final Balance: <b>${fmt(balance)}</b>
          </Text>
        </Group>
      </Stack>
    </Modal>
  );
}
