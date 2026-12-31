'use client';

import { PaletteIcon } from 'lucide-react';
import { type KeyboardEvent, type RefObject, useId, useState } from 'react';

import { parseBbColor } from '@mageguildwars/contracts';

import { BbCodeToolbarButton } from '../BbCodeToolbarButton';
import { HexColor } from '../HexColor';
import { Button, Input, Label, Popover, PopoverContent, PopoverTrigger } from '../ui';
import { PALETTE } from './palette';

type BbCodeColorPickerProps = {
  /** Gets the focus back after the picker closes */
  focusRef: RefObject<HTMLElement | null>;
  onPick: (color: string) => void;
};

export function BbCodeColorPicker({ focusRef, onPick }: BbCodeColorPickerProps) {
  const inputId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [customColor, setCustomColor] = useState('#');
  const parsedColor = parseBbColor(customColor);

  const pick = (color: string) => {
    setIsOpen(false);
    onPick(color);
  };

  const pickCustom = () => {
    if (parsedColor) {
      pick(parsedColor);
    }
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    // The picker may be a part of a form, which Enter would submit
    if (event.key === 'Enter') {
      event.preventDefault();
      pickCustom();
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger render={<BbCodeToolbarButton label="Kolor" />}>
        <PaletteIcon aria-hidden />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label="Kolor tekstu"
        className="w-auto"
        finalFocus={focusRef}
      >
        <div className="grid grid-flow-col grid-rows-5 gap-0.5">
          {PALETTE.flatMap(({ name, shades }) =>
            shades.map((shade) => (
              <button
                key={shade}
                aria-label={`${name} ${shade}`}
                className="rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring"
                onClick={() => pick(shade)}
                title={`${name} ${shade}`}
                type="button"
              >
                <HexColor
                  className="block size-5 rounded-sm bg-(--hex-readable) transition-transform hover:scale-110"
                  color={shade}
                />
              </button>
            )),
          )}
        </div>
        <div className="flex items-end gap-2">
          <div className="flex flex-1 flex-col gap-1.5">
            <Label htmlFor={inputId}>Własny kolor (HEX)</Label>
            <Input
              id={inputId}
              className="w-full font-mono"
              maxLength={7}
              onChange={({ target }) => setCustomColor(target.value)}
              onKeyDown={handleKeyDown}
              value={customColor}
            />
          </div>
          {parsedColor && (
            <HexColor className="size-8 rounded-lg bg-(--hex-readable)" color={parsedColor} />
          )}
          <Button disabled={!parsedColor} onClick={pickCustom} type="button">
            Wstaw
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
