import { act, render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

// user-event ships its own copy of @testing-library/dom, so its events are
// not wrapped in React's act() automatically.
const user = Object.fromEntries(
  ['click', 'type', 'clear', 'selectOptions'].map((name) => [
    name,
    (...args) => act(() => { userEvent[name](...args); }),
  ])
);

beforeEach(() => {
  localStorage.clear();
  jest.spyOn(window, 'confirm').mockReturnValue(true);
});

afterEach(() => jest.restoreAllMocks());

const addPlayer = (name) => {
  user.type(screen.getByPlaceholderText(/voeg speler toe/i), `${name}{enter}`);
};

const scoreOf = (name) => {
  const row = screen.getAllByRole('row').find((r) => within(r).queryByText(name));
  return within(row).getAllByRole('cell').map((c) => c.textContent);
};

// In the score modal: tap one player for each row
const fillRound = (modal, { cards, spades, cardsHolder }) => {
  const pick = (groupName, playerName) => {
    const group = within(modal).getByRole('group', { name: groupName });
    user.click(within(group).getByRole('button', { name: playerName }));
  };
  pick('Meeste kaarten', cards);
  pick('Meeste ♠', spades);
  ['♦10', '♠2', '♠A', '♥A', '♦A', '♣A'].forEach((symbol) => pick(symbol, cardsHolder));
};

test('renders the score tracker', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /wippen score tracker/i })).toBeInTheDocument();
});

test('shows distinct errors for empty and duplicate player names', () => {
  render(<App />);
  user.click(screen.getByRole('button', { name: 'Toevoegen' }));
  expect(screen.getByText('Vul een naam in.')).toBeInTheDocument();

  addPlayer('Anna');
  addPlayer('Anna');
  expect(screen.getByText('Er is al een speler met de naam "Anna".')).toBeInTheDocument();
});

test('enter a round, then edit it and see totals recalculated', async () => {
  render(<App />);
  addPlayer('Anna');
  addPlayer('Bert');

  user.click(screen.getByRole('button', { name: 'Volgende ronde' }));
  let modal = await screen.findByRole('dialog');

  // Saving an empty round lists what is missing
  user.click(within(modal).getByRole('button', { name: 'Scores toevoegen' }));
  expect(within(modal).getByRole('alert')).toHaveTextContent('Nog in te vullen: Meeste kaarten, Meeste ♠, ♦10');

  fillRound(modal, { cards: 'Anna', spades: 'Anna', cardsHolder: 'Anna' });
  // Live preview: 2 + 2 + 7 card points
  expect(within(modal).getAllByTitle('Punten deze ronde').map((e) => e.textContent)).toEqual(['+11', '+0']);
  user.click(within(modal).getByRole('button', { name: 'Scores toevoegen' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

  expect(scoreOf('Anna')).toEqual(['KoploperAnna', '+11', '11']); // crown icon title
  expect(scoreOf('Bert')).toEqual(['Bert', '+0', '0']);
  expect(screen.getByText('Rondes gespeeld: 1')).toBeInTheDocument();

  // Edit round 1: ♦10 was actually Bert's
  user.click(screen.getByRole('button', { name: 'Bekijk rondes' }));
  modal = await screen.findByRole('dialog');
  user.selectOptions(within(modal).getByLabelText('Wat wil je bekijken?'), 'Ronde 1');
  user.click(within(modal).getByRole('button', { name: 'Bewerken' }));
  expect(within(modal).queryByRole('button', { name: /verwijder/i })).not.toBeInTheDocument();

  modal = await screen.findByRole('dialog', { name: 'Ronde 1 bewerken' });
  const diamondTen = within(modal).getByRole('group', { name: '♦10' });
  expect(within(diamondTen).getByRole('button', { name: 'Anna' })).toHaveAttribute('aria-pressed', 'true');
  user.click(within(diamondTen).getByRole('button', { name: 'Bert' }));
  // Most spades was a tie: select Bert as well (1 point each instead of 2)
  const mostSpades = within(modal).getByRole('group', { name: 'Meeste ♠' });
  user.click(within(mostSpades).getByRole('button', { name: 'Bert' }));
  expect(within(mostSpades).getByRole('button', { name: 'Anna' })).toHaveAttribute('aria-pressed', 'true');
  expect(within(mostSpades).getByRole('button', { name: 'Bert' })).toHaveAttribute('aria-pressed', 'true');
  user.click(within(modal).getByRole('button', { name: 'Wijzigingen opslaan' }));

  // Returns to the round overview with updated numbers
  modal = await screen.findByRole('dialog', { name: 'Rondes overzicht' });

  // Card statistics: Bert had the ♦10 once, Anna had ♠2 once, both tied on most ♠
  user.selectOptions(within(modal).getByLabelText('Wat wil je bekijken?'), 'stats');
  const statsRow = (label) =>
    within(within(modal).getByRole('rowheader', { name: label }).closest('tr'))
      .getAllByRole('cell').map((c) => c.textContent);
  expect(statsRow('♦10')).toEqual(['0', '1']);
  expect(statsRow('♠2')).toEqual(['1', '0']);
  expect(statsRow('Meeste ♠')).toEqual(['1', '1']);

  user.click(within(modal).getByRole('button', { name: 'Sluiten' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

  expect(scoreOf('Anna')).toEqual(['KoploperAnna', '+8', '8']);
  expect(scoreOf('Bert')).toEqual(['Bert', '+3', '3']);
});

test('rename and remove players in settings, and switch language', async () => {
  render(<App />);
  addPlayer('Anna');
  addPlayer('Bert');

  // Player management lives in the settings modal, not on the scoreboard
  expect(screen.queryByRole('button', { name: 'Anna hernoemen' })).not.toBeInTheDocument();
  user.click(screen.getByRole('button', { name: 'Instellingen' }));
  const modal = await screen.findByRole('dialog', { name: 'Instellingen' });

  user.click(within(modal).getByRole('button', { name: 'Anna hernoemen' }));
  const input = screen.getByRole('textbox', { name: 'Anna hernoemen' });
  user.clear(input);
  user.type(input, 'Bert{enter}');
  expect(screen.getByText('Er is al een speler met de naam "Bert".')).toBeInTheDocument();
  user.clear(input);
  user.type(input, 'Annie{enter}');
  expect(within(modal).getByText('Annie')).toBeInTheDocument();

  user.click(within(modal).getByRole('button', { name: 'Bert verwijderen' }));
  expect(window.confirm).toHaveBeenCalled();
  expect(within(modal).queryByText('Bert')).not.toBeInTheDocument();

  user.click(within(modal).getByRole('button', { name: 'English' }));
  expect(screen.getByRole('button', { name: 'Next round' })).toBeInTheDocument();
  expect(document.documentElement.lang).toBe('en');
});
