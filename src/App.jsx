import { AppShell, Group, Title, Text, Grid, Card } from "@mantine/core";
import SummaryModal from "./components/SummaryModal";
import CandlestickChart from "./components/CandlestickChart";
import TradePanel from "./components/TradePanel";
import { useGame } from "./context/GameContext";

function App() {
  const { candles } = useGame();

  console.log(candles);

  return (
    <>
      <AppShell padding="md">
        <AppShell.Header>
          <Group position="apart" style={{ height: 64 }} px="md">
            <Title order={3}>Trading Game</Title>
            <Text size="sm" c="dimmed">
              Lightweight Candles • React • Mantine
            </Text>
          </Group>
        </AppShell.Header>

        <AppShell.Main>
          <Grid>
            <Grid.Col span={{ base: 12, md: 8 }}>
              <Card withBorder radius="lg" p="lg">
                <Group position="apart" mb="sm">
                  <Title order={4}>Candlestick Chart (1s)</Title>
                  <Text size="sm" color="dimmed">
                    Simulated
                  </Text>
                </Group>
                <CandlestickChart />
              </Card>
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 4 }}>
              <TradePanel />
            </Grid.Col>
          </Grid>

          <SummaryModal />
        </AppShell.Main>
      </AppShell>
    </>
  );
}

export default App;
