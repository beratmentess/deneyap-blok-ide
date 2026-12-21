import * as Blockly from 'blockly/core';
import { getBoardById } from '../../core/boards/boardDefinitions';
import { BoardInfo } from '../../core/types';

// Blokların pin açılır listeleri seçili karta göre oluşturulur. Seçili kart App tarafından
// (kart değiştiğinde ve proje açılırken, çalışma alanı yüklenmeden önce) burada güncellenir.
let activeBoardId = 'deneyapkart';

export const setActiveBoard = (id: string) => {
  activeBoardId = id;
};

export const getActiveBoard = (): BoardInfo => getBoardById(activeBoardId);

export type PinKind = 'digital' | 'analog' | 'pwm';

const pinsOf = (board: BoardInfo, kind: PinKind) =>
  kind === 'digital' ? board.digitalPins : kind === 'analog' ? board.analogPins : board.pwmPins;

const PIN_NAME = /^[DA](?:[0-9]|[1-9][0-9])$/;

/**
 * Seçili kartın pinlerini listeleyen açılır alan. Başka bir kart için kaydedilmiş bir projede
 * (veya kart sonradan değiştirildiğinde) karta ait olmayan pin değeri kaybolmaz; listede
 * "(bu kartta yok)" etiketiyle görünür ve derlemeden önce uyarı verilir.
 */
export class PinDropdown extends Blockly.FieldDropdown {
  constructor(kind: PinKind) {
    super(function (this: Blockly.FieldDropdown) {
      const board = getActiveBoard();
      const options: [string, string][] = pinsOf(board, kind).map((p) => [p, p]);
      const current = this && typeof this.getValue === 'function' ? this.getValue() : null;
      if (current && !options.some((o) => o[1] === current)) {
        options.push([`${current} (bu kartta yok)`, current]);
      }
      return options;
    });
  }

  protected override doClassValidation_(newValue?: any): any {
    if (typeof newValue === 'string' && PIN_NAME.test(newValue)) return newValue;
    return super.doClassValidation_(newValue);
  }
}
