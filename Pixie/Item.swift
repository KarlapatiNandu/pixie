//
//  Item.swift
//  Pixie
//
//  Created by Nandu K on 31/12/26.
//

import Foundation
import SwiftData

@Model
final class Item {
    var timestamp: Date
    
    init(timestamp: Date) {
        self.timestamp = timestamp
    }
}
