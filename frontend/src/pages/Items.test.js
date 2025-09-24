import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { DataProvider } from '../state/DataContext';
import Items from './Items';
import '@testing-library/jest-dom';

jest.mock('react-window', () => ({
  FixedSizeList: ({ children, itemCount }) => (
    <ul>{Array.from({ length: itemCount }).map((_, i) => children({ index: i, style: {} }))}</ul>
  )
}));

beforeEach(() => {
  global.fetch = jest.fn(() => Promise.resolve({
    json: () => Promise.resolve({
      items: [
        { id: 1, name: 'Laptop Pro' },
        { id: 2, name: 'Standing Desk' }
      ],
      total: 2,
      page: 1,
      limit: 20
    })
  }));
});