import {
  Card,
  Stack,
  Group,
  Title,
  Text,
  Divider,
  Paper,
  Badge,
  Button,
} from "@mantine/core";
import { useGame } from "../context/GameContext";

const fmt = (n) =>
  new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(n);

export default function TradePanel() {
  const {
    balance,
    position,
    buy,
    sell,
    unrealized,
    lastPrice,
    isOpen,
    start,
    end,
    error,
    setError,
    realizedPnL,
  } = useGame();
  return (
    <Card withBorder radius="lg" p="lg">
      <Stack>
        <Group position="apart">
          <Title order={4}>Trading Panel</Title>
          <Badge color={isOpen ? "green" : "red"} variant="light">
            {isOpen ? "Market Open" : "Market Closed"}
          </Badge>
        </Group>

        <Text size="sm" c="dimmed">
          Session: {start.format("MMM D, YYYY")} {start.format("h:mm A")} –{" "}
          {end.format("h:mm A")}
        </Text>
        <Divider />

        <Group>
          <Paper withBorder p="md" radius="md" style={{ flex: 1 }}>
            <Text size="sm" c="dimmed">
              Balance
            </Text>
            <Title order={3}>${fmt(balance)}</Title>
          </Paper>

          <Paper withBorder p="md" radius="md" style={{ flex: 1 }}>
            <Text size="sm" c="dimmed">
              Last Price
            </Text>
            <Title order={3}>${fmt(lastPrice)}</Title>
          </Paper>

          <Paper withBorder p="md" radius="md" style={{ flex: 1 }}>
            <Text size="sm" c="dimmed">
              Unrealized PnL
            </Text>
            <Title order={3} c={unrealized >= 0 ? "green" : "red"}>
              {unrealized >= 0 ? "+" : ""}${fmt(unrealized)}
            </Title>
          </Paper>
          <Paper withBorder p="md" radius="md" style={{ flex: 1 }}>
            <Text size="sm" c="dimmed">
              PnL
            </Text>
            <Title order={3} c={realizedPnL >= 0 ? "green" : "red"}>
              {realizedPnL >= 0 ? "+" : ""}${fmt(realizedPnL)}
            </Title>
          </Paper>
        </Group>

        <Card withBorder p="md" radius="md">
          {position ? (
            <Group position="apart">
              <Stack>
                <Text size="sm" c="dimmed">
                  Open Position
                </Text>
                <Text>Qty: {position.qty}</Text>
                <Text>Entry: ${fmt(position.entryPrice)}</Text>
              </Stack>
              <Button color="red" onClick={sell}>
                Sell (Close)
              </Button>
            </Group>
          ) : (
            <Group position="apart">
              <Stack>
                <Text size="sm" c="dimmed">
                  No open position
                </Text>
                <Text size="sm">
                  Click Buy to open a long position of 10 units
                </Text>
              </Stack>
              <Button color="green" onClick={buy}>
                Buy
              </Button>
            </Group>
          )}
        </Card>

        {error && (
          <Text
            c="red"
            size="sm"
            onClick={() => setError("")}
            style={{ cursor: "pointer" }}
          >
            {error} (click to dismiss)
          </Text>
        )}
      </Stack>
    </Card>
  );
}
