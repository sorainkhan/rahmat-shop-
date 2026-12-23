update products p set name_en = v.n from (values ('honey','Pure Honey'),('honeynut','Honey Nuts'),('gur','Date Molasses'),
('dates','Premium Dates'),('ghee','Ghee'),('shawl','Designer Winter Shawl'),('china','Chinese Winter Shawl'),('cap','Calligraphy Cap')) v(id,n) where p.id = v.id;
