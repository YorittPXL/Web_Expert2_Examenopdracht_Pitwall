// Unit/integratietests voor de API service (json-server fetch helpers)
// We mocken de globale fetch zodat er geen echte server nodig is.

import {
  getCircuits,
  getCircuit,
  getCars,
  createCar,
  deleteCar,
  getSetups,
  getSetupsByCar,
  getSetup,
  createSetup,
  updateSetup,
  deleteSetup,
  getSessions,
  createSession,
  deleteSession,
} from '../services/api';

// Hulpfunctie: bouw een nep-fetch die een bepaalde JSON teruggeeft
function mockFetchResolved(data: any, ok = true) {
  return jest.fn(() =>
    Promise.resolve({
      ok,
      status: ok ? 200 : 500,
      json: async () => data,
    })
  );
}

// Voor elke test starten we met een schone fetch-mock
beforeEach(() => {
  jest.clearAllMocks();
});

describe('Circuits ophalen', () => {
  test('getCircuits geeft de lijst terug die de server stuurt', async () => {
    const fakeCircuits = [{ id: 'spa', name: 'Spa-Francorchamps' }];
    global.fetch = mockFetchResolved(fakeCircuits) as any;

    const result = await getCircuits();
    expect(result).toEqual(fakeCircuits);
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  test('getCircuits geeft een lege array terug als de fetch faalt', async () => {
    // Simuleer een netwerkfout (offline)
    global.fetch = jest.fn(() => Promise.reject(new Error('Network down'))) as any;

    const result = await getCircuits();
    expect(result).toEqual([]);
  });

  test('getCircuit haalt een enkel circuit op via het ID', async () => {
    const circuit = { id: 'zolder', name: 'Circuit Zolder' };
    global.fetch = mockFetchResolved(circuit) as any;

    const result = await getCircuit('zolder');
    expect(result).toEqual(circuit);
    // De juiste URL moet aangeroepen worden
    expect((global.fetch as jest.Mock).mock.calls[0][0]).toContain('/circuits/zolder');
  });

  test('getCircuit geeft null terug bij een fout', async () => {
    global.fetch = jest.fn(() => Promise.reject(new Error('fail'))) as any;
    const result = await getCircuit('onbekend');
    expect(result).toBeNull();
  });
});

describe("Auto's beheren", () => {
  test('getCars geeft de autolijst terug', async () => {
    const cars = [{ id: 'porsche', name: 'Porsche 992 GT3' }];
    global.fetch = mockFetchResolved(cars) as any;

    const result = await getCars();
    expect(result).toEqual(cars);
  });

  test('createCar stuurt een POST met de juiste body', async () => {
    const newCar = { name: 'BMW M4 GT3', category: 'GT3' as const };
    const created = { id: 'bmw', ...newCar };
    global.fetch = mockFetchResolved(created) as any;

    const result = await createCar(newCar as any);
    expect(result).toEqual(created);

    // Controleer dat het een POST was met JSON-body
    const options = (global.fetch as jest.Mock).mock.calls[0][1];
    expect(options.method).toBe('POST');
    expect(JSON.parse(options.body)).toEqual(newCar);
  });

  test('deleteCar geeft true terug bij succes', async () => {
    global.fetch = mockFetchResolved({}) as any;
    const result = await deleteCar('bmw');
    expect(result).toBe(true);

    const options = (global.fetch as jest.Mock).mock.calls[0][1];
    expect(options.method).toBe('DELETE');
  });

  test('deleteCar geeft false terug bij een fout', async () => {
    global.fetch = jest.fn(() => Promise.reject(new Error('fail'))) as any;
    const result = await deleteCar('bmw');
    expect(result).toBe(false);
  });
});

describe('Setups beheren', () => {
  test('getSetups geeft alle setups terug', async () => {
    const setups = [{ id: 's1', name: 'Spa Quali' }];
    global.fetch = mockFetchResolved(setups) as any;
    expect(await getSetups()).toEqual(setups);
  });

  test('getSetupsByCar filtert op carId in de URL', async () => {
    global.fetch = mockFetchResolved([]) as any;
    await getSetupsByCar('porsche');
    expect((global.fetch as jest.Mock).mock.calls[0][0]).toContain('carId=porsche');
  });

  test('getSetup haalt een enkele setup op', async () => {
    const setup = { id: 's1', name: 'Spa Quali' };
    global.fetch = mockFetchResolved(setup) as any;
    expect(await getSetup('s1')).toEqual(setup);
  });

  test('createSetup stuurt een POST', async () => {
    const created = { id: 's2', name: 'Zolder Race' };
    global.fetch = mockFetchResolved(created) as any;
    const result = await createSetup({ name: 'Zolder Race' } as any);
    expect(result).toEqual(created);
    expect((global.fetch as jest.Mock).mock.calls[0][1].method).toBe('POST');
  });

  test('updateSetup stuurt een PATCH met de wijzigingen', async () => {
    const updated = { id: 's1', name: 'Spa Quali' };
    global.fetch = mockFetchResolved(updated) as any;
    await updateSetup('s1', { name: 'Spa Quali' });
    const options = (global.fetch as jest.Mock).mock.calls[0][1];
    expect(options.method).toBe('PATCH');
    expect(JSON.parse(options.body)).toEqual({ name: 'Spa Quali' });
  });

  test('deleteSetup geeft true terug bij succes', async () => {
    global.fetch = mockFetchResolved({}) as any;
    expect(await deleteSetup('s1')).toBe(true);
  });
});

describe('Sessies beheren', () => {
  test('getSessions geeft de sessielijst terug', async () => {
    const sessions = [{ id: 'sess1', carId: 'porsche' }];
    global.fetch = mockFetchResolved(sessions) as any;
    expect(await getSessions()).toEqual(sessions);
  });

  test('createSession stuurt een POST met de sessiedata', async () => {
    const created = { id: 'sess1', carId: 'porsche' };
    global.fetch = mockFetchResolved(created) as any;
    const result = await createSession({ carId: 'porsche' } as any);
    expect(result).toEqual(created);
    expect((global.fetch as jest.Mock).mock.calls[0][1].method).toBe('POST');
  });

  test('deleteSession geeft true terug bij succes', async () => {
    global.fetch = mockFetchResolved({}) as any;
    expect(await deleteSession('sess1')).toBe(true);
  });
});
