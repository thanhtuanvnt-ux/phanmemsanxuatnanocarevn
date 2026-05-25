-- ============================================================
-- SEED DATA: 83 assets for NanoCare Pharma Manufacturing Plant
-- Run AFTER schema.sql
-- ============================================================

-- Insert assets (wo_number, profiles seeded separately via Auth)
-- All assets start as 'active' unless noted

INSERT INTO assets (code, name, category, location, manufacturer, model, serial_number, status, specs, calibration_due, calibration_interval_months)
VALUES

-- ── Thiết bị Lab (15) ────────────────────────────────────────
('NM-001','Máy HPLC Phân tích','Thiết bị Lab','Phòng QC','Waters','Alliance e2695','WAT-2695-001','active','{"Cột sắc ký":"C18 4.6x250mm","Bước sóng":"210-800nm","Áp suất tối đa":"6000 psi"}','2025-09-01',6),
('NM-002','Máy đo pH để bàn','Thiết bị Lab','Phòng QC','Mettler Toledo','Seven Excellence','MT-SE-001','active','{"Dải đo":"0-14","Độ phân giải":"0.001 pH","Điện cực":"InLab Expert Pro"}','2025-07-15',3),
('NM-003','Cân phân tích 4 số','Thiết bị Lab','Phòng QC','Sartorius','Cubis II MSA','SAR-MSA-003','active','{"Năng suất":"220g","Độ phân giải":"0.0001g","Chuẩn IP":"65"}','2025-06-30',6),
('NM-004','Cân kỹ thuật 2 số','Thiết bị Lab','Phòng QC','Sartorius','Entris II BCE','SAR-BCE-004','active','{"Năng suất":"4200g","Độ phân giải":"0.01g"}','2025-10-01',12),
('NM-005','Máy đo độ hòa tan','Thiết bị Lab','Phòng QC','Agilent','708-DS','AGI-708-005','active','{"Số vị trí":"8","Tốc độ khuấy":"25-250 rpm","Nhiệt độ":"37±0.5°C"}','2025-08-01',6),
('NM-006','Tủ sấy phòng lab','Thiết bị Lab','Phòng QC','Memmert','UN55','MEM-UN55-006','active','{"Thể tích":"53L","Nhiệt độ":"30-300°C","Đồng đều":"±1°C"}',null,null),
('NM-007','Lò nung mẫu','Thiết bị Lab','Phòng QC','Nabertherm','L 9/11','NAB-L9-007','active','{"Thể tích":"9L","Nhiệt độ tối đa":"1100°C"}',null,null),
('NM-008','Máy ly tâm phòng thí nghiệm','Thiết bị Lab','Phòng QC','Eppendorf','5810R','EPP-5810-008','active','{"Tốc độ tối đa":"14000 rpm","Rotor":"A-4-81","Làm lạnh":"4°C"}',null,null),
('NM-009','Máy đo quang UV-Vis','Thiết bị Lab','Phòng QC','Shimadzu','UV-1900','SHI-UV19-009','active','{"Dải bước sóng":"190-1100nm","Độ phân giải":"1nm","Nguồn sáng":"D2/W"}','2025-11-01',12),
('NM-010','Máy đo độ nhớt','Thiết bị Lab','Phòng QC','Brookfield','DV3T','BRK-DV3T-010','active','{"Dải đo":"1-3M cP","Spindle":"LV/RV","Nhiệt độ":"10-100°C"}','2025-09-15',6),
('NM-011','Kính hiển vi quang học','Thiết bị Lab','Phòng Vi sinh','Olympus','CX43','OLY-CX43-011','active','{"Độ phóng đại":"40x-400x","Camera":"5MP"}',null,null),
('NM-012','Máy đếm khuẩn lạc','Thiết bị Lab','Phòng Vi sinh','IUL','Flash&Go','IUL-FG-012','active','{"Đĩa":"90mm","Đèn UV":"254nm"}',null,null),
('NM-013','Tủ cấy vô trùng (LAF)','Thiết bị Lab','Phòng Vi sinh','AirClean','600 WorkStation','AIR-600-013','active','{"Cấp sạch":"ISO 5","Luồng khí":"0.45 m/s","HEPA":"H14"}',null,null),
('NM-014','Máy đo điểm nóng chảy','Thiết bị Lab','Phòng QC','Stuart','SMP40','STU-SMP40-014','active','{"Dải đo":"40-400°C","Độ phân giải":"0.1°C"}','2025-07-01',6),
('NM-015','Máy sắc ký khí GC','Thiết bị Lab','Phòng QC','Shimadzu','GC-2030','SHI-GC2030-015','active','{"Cột":"DB-5 30m","Detector":"FID/TCD","Chia dòng":"1:100"}','2026-01-01',12),

-- ── Thiết bị đo lường (12) ───────────────────────────────────
('NM-016','Nhiệt kế điện tử chuẩn','Thiết bị đo lường','Phòng QC','Fluke','1524','FLK-1524-016','active','{"Kênh":"2","Dải đo":"-200 to 650°C","Độ chính xác":"±0.002°C"}','2025-06-15',6),
('NM-017','Máy đo nhiệt độ/độ ẩm','Thiết bị đo lường','Kho nguyên liệu','Testo','645','TES-645-017','active','{"Dải nhiệt độ":"-20 to 70°C","Dải độ ẩm":"0-100%RH"}','2025-08-15',6),
('NM-018','Áp kế chuẩn phòng sạch','Thiết bị đo lường','Phòng sạch GMP','Dwyer','2000-00','DWY-2000-018','active','{"Dải đo":"0-1 inWC","Độ chính xác":"±1%"}','2025-09-01',6),
('NM-019','Máy đo tiểu phân (hạt)','Thiết bị đo lường','Phòng QC','Malvern','Mastersizer 3000','MAL-MS3K-019','active','{"Dải đo":"0.01-3500μm","Phân tán":"ướt/khô"}','2026-03-01',12),
('NM-020','Máy đo độ cứng viên','Thiết bị đo lường','Phòng QC','Dr. Schleuniger','8M','SCH-8M-020','active','{"Lực tối đa":"500N","Độ phân giải":"0.1N"}','2025-10-01',6),
('NM-021','Máy đo độ dày viên','Thiết bị đo lường','Phòng QC','Mitutoyo','IP65','MIT-IP65-021','active','{"Dải đo":"0-50mm","Độ phân giải":"0.001mm"}','2025-07-01',6),
('NM-022','Máy đo độ mài mòn viên','Thiết bị đo lường','Phòng QC','Erweka','TAR20','ERW-TAR20-022','active','{"Trống":"Ø286mm","Tốc độ":"25 rpm"}','2025-11-01',12),
('NM-023','Pipette điện tử đa kênh','Thiết bị đo lường','Phòng QC','Eppendorf','Multipette','EPP-MUL-023','active','{"Kênh":"8","Thể tích":"0.5-5000μL"}','2025-06-01',6),
('NM-024','Nhiệt kế bức xạ (hồng ngoại)','Thiết bị đo lường','Xưởng sản xuất','Fluke','62 MAX+','FLK-62MAX-024','active','{"Dải đo":"-30 to 650°C","Tỷ lệ":"12:1"}','2025-12-01',12),
('NM-025','Máy đo lưu lượng khí','Thiết bị đo lường','Phòng sạch GMP','TSI','4040','TSI-4040-025','active','{"Dải đo":"0-300 LPM","Độ chính xác":"±3%"}','2025-08-01',6),
('NM-026','Đồng hồ đo áp suất khí nén','Thiết bị đo lường','Phòng nén khí','Wika','232.50','WIK-232-026','active','{"Dải đo":"0-16 bar","Đường kính":"100mm"}','2025-10-15',12),
('NM-027','Máy đo độ ẩm nguyên liệu','Thiết bị đo lường','Phòng QC','Mettler Toledo','HX204','MT-HX204-027','active','{"Nguyên lý":"Hồng ngoại","Dải":"0-100%","Độ phân giải":"0.01%"}','2025-09-01',6),

-- ── Đóng gói (10) ────────────────────────────────────────────
('NM-028','Máy đóng gói vỉ nhôm','Đóng gói','Xưởng đóng gói','IMA','C40','IMA-C40-028','active','{"Tốc độ":"60-200 vỉ/phút","Khổ màng":"230mm","Nhiệt ép":"120-200°C"}',null,null),
('NM-029','Máy đóng gói túi zipper','Đóng gói','Xưởng đóng gói','Multivac','R105','MUL-R105-029','active','{"Năng suất":"600 túi/h","Hàn nhiệt":"200°C"}',null,null),
('NM-030','Máy in hạn sử dụng (inkjet)','Đóng gói','Xưởng đóng gói','Videojet','1610','VID-1610-030','active','{"Tốc độ in":"5 m/s","Độ phân giải":"300 dpi"}',null,null),
('NM-031','Máy dán nhãn tự động','Đóng gói','Xưởng đóng gói','HERMA','500','HER-500-031','active','{"Tốc độ":"300 nhãn/phút","Độ chính xác":"±0.3mm"}',null,null),
('NM-032','Máy đóng hộp carton','Đóng gói','Xưởng đóng gói','Marchesini','MA 205','MAR-MA205-032','active','{"Năng suất":"60 hộp/phút","Khổ carton":"150-400mm"}',null,null),
('NM-033','Băng tải đóng gói','Đóng gói','Xưởng đóng gói','Nội địa','BT-600','ND-BT600-033','active','{"Chiều dài":"6m","Băng rộng":"300mm","Tốc độ":"0.1-1 m/s"}',null,null),
('NM-034','Máy kiểm tra rò rỉ vỉ','Đóng gói','Xưởng đóng gói','Sepha','PackTest','SEP-PT-034','active','{"Phương pháp":"Chân không","Độ nhạy":"0.1ml/h"}',null,null),
('NM-035','Máy hút chân không túi','Đóng gói','Xưởng đóng gói','Henkelman','Jumbo 42','HEN-J42-035','active','{"Buồng":"542x420mm","Bơm":"21 m³/h"}',null,null),
('NM-036','Máy đếm viên thuốc','Đóng gói','Xưởng đóng gói','IMA','Speedcount 16','IMA-SC16-036','active','{"Kênh":"16","Tốc độ":"120 lọ/phút"}',null,null),
('NM-037','Máy đóng nắp chai','Đóng gói','Xưởng đóng gói','Nội địa','CN-200','ND-CN200-037','active','{"Mômen xoắn":"0.3-3 Nm","Kích thước nắp":"10-60mm"}',null,null),

-- ── Lọc nước (8) ─────────────────────────────────────────────
('NM-038','Hệ thống RO 2000L/h','Lọc nước','Phòng xử lý nước','Siemens','ORION HR-2T','SIE-RO2T-038','active','{"Công suất":"2000 L/h","Hệ số loại bỏ":">99%","Màng":"BW30-400"}',null,null),
('NM-039','Hệ thống WFI 1000L','Lọc nước','Phòng xử lý nước','Stilmas','MS-WAT-1000','STI-WAT1K-039','active','{"Loại":"Đa hiệu ứng","Công suất":"1000 L/h","Tiêu chuẩn":"USP WFI"}',null,null),
('NM-040','Máy lọc siêu tinh (UF)','Lọc nước','Phòng xử lý nước','Pall','Centramate','PAL-CTM-040','active','{"Ngưỡng lọc":"10 kDa","Diện tích":"0.6 m²"}',null,null),
('NM-041','Thiết bị khử ion EDI','Lọc nước','Phòng xử lý nước','GE Water','E-Cell MK-2','GEW-ECMK2-041','active','{"Công suất":"2500 L/h","Điện trở":"15-18 MΩ·cm"}',null,null),
('NM-042','Bồn chứa nước RO 5000L','Lọc nước','Phòng xử lý nước','Nội địa','SS-5000','ND-SS5K-042','active','{"Thể tích":"5000L","Vật liệu":"SS316L","Áp suất":"3 bar"}',null,null),
('NM-043','Hệ thống TOC monitor','Lọc nước','Phòng xử lý nước','GE','Sievers M9e','GEW-M9E-043','active','{"Dải đo":"0.03-50000 ppb","Phương pháp":"UV/ozone"}','2025-12-01',12),
('NM-044','Máy bơm tuần hoàn nước','Lọc nước','Phòng xử lý nước','Grundfos','CM5-6','GRU-CM5-044','active','{"Lưu lượng":"5 m³/h","Cột áp":"52m","Motor":"0.75 kW"}',null,null),
('NM-045','UV diệt khuẩn nước 25W','Lọc nước','Phòng xử lý nước','Wedeco','Spektrotherm','WED-SPK-045','active','{"Công suất UV":"25W","Lưu lượng":"2000 L/h","Bước sóng":"254nm"}',null,null),

-- ── Bảo quản (10) ────────────────────────────────────────────
('NM-046','Tủ lạnh bảo quản dược 2-8°C (A)','Bảo quản','Kho mát','Thermo Scientific','TSG Series','TSC-TSG-046','active','{"Thể tích":"700L","Nhiệt độ":"2-8°C","Cảnh báo":"±0.5°C"}',null,null),
('NM-047','Tủ lạnh bảo quản dược 2-8°C (B)','Bảo quản','Kho mát','Thermo Scientific','TSG Series','TSC-TSG-047','active','{"Thể tích":"700L","Nhiệt độ":"2-8°C","Cảnh báo":"±0.5°C"}',null,null),
('NM-048','Tủ đông -20°C','Bảo quản','Kho lạnh','Haier','DW-20L388','HAI-DW20-048','active','{"Thể tích":"388L","Nhiệt độ":"-20±5°C","Cảnh báo":"-15°C"}',null,null),
('NM-049','Tủ đông sâu -80°C','Bảo quản','Kho lạnh','Thermo Scientific','TSX700V','TSC-TSX700-049','active','{"Thể tích":"700L","Nhiệt độ":"-80°C","Hệ thống dự phòng":"Cascade"}',null,null),
('NM-050','Phòng lạnh 2-8°C','Bảo quản','Kho nguyên liệu','Daikin','VRV IV','DAI-VRV4-050','active','{"Thể tích":"120 m³","Nhiệt độ":"5±3°C","COP":"4.2"}',null,null),
('NM-051','Tủ bảo quản nhiệt độ phòng','Bảo quản','Kho thành phẩm','Memmert','SF-750','MEM-SF750-051','active','{"Thể tích":"749L","Nhiệt độ":"15-45°C","Độ ẩm":"10-90%RH"}',null,null),
('NM-052','Hệ thống giám sát nhiệt độ','Bảo quản','Toàn nhà máy','Comet','Ms6H','COM-MS6H-052','active','{"Cảm biến":"24 điểm","Giao tiếp":"LAN/GPRS","Ghi log":"1 phút"}',null,null),
('NM-053','Tủ chứa hóa chất nguy hiểm','Bảo quản','Phòng QC','Düperthal','CLIC XL','DUP-CLIC-053','active','{"Thể tích":"461L","Tải trọng":"1000 kg","Tiêu chuẩn":"EN 14727"}',null,null),
('NM-054','Kho thoáng khí nguyên liệu','Bảo quản','Kho nguyên liệu','Nội địa','KTK-01','ND-KTK01-054','active','{"Thể tích":"200 m³","Quạt thông gió":"5 ACH","Nhiệt độ":"15-30°C"}',null,null),
('NM-055','Tủ ổn nhiệt độ ẩm ICH','Bảo quản','Phòng QC','Memmert','HPP750','MEM-HPP750-055','active','{"Thể tích":"749L","Nhiệt độ":"0-70°C","Độ ẩm":"10-98%RH","ICH":"Q1A/Q1B"}',null,null),

-- ── Tiệt trùng (8) ───────────────────────────────────────────
('NM-056','Nồi hấp autoclave 100L (A)','Tiệt trùng','Phòng Vi sinh','Systec','VX-100','SYS-VX100-056','active','{"Thể tích":"100L","Nhiệt độ":"121-134°C","Áp suất":"2.1 bar","Chuẩn":"EN 285"}',null,null),
('NM-057','Nồi hấp autoclave 100L (B)','Tiệt trùng','Phòng Vi sinh','Systec','VX-100','SYS-VX100-057','active','{"Thể tích":"100L","Nhiệt độ":"121-134°C","Áp suất":"2.1 bar","Chuẩn":"EN 285"}',null,null),
('NM-058','Máy tiệt trùng khô 200L','Tiệt trùng','Xưởng sản xuất','Memmert','SF200','MEM-SF200-058','active','{"Thể tích":"200L","Nhiệt độ":"50-300°C","Phân phối khí":"Đa chiều"}',null,null),
('NM-059','Hệ thống CIP/SIP thiết bị','Tiệt trùng','Xưởng sản xuất','GEA','CleanMaster','GEA-CIP-059','active','{"Bồn CIP":"500L","Nhiệt độ SIP":"121°C","Pump":"200 L/min"}',null,null),
('NM-060','Đèn UV phòng sạch 30W (phòng 1)','Tiệt trùng','Phòng sạch A','Philips','TUV 30W/G30T8','PHI-UV30-060','active','{"Công suất UV":"9W","Bước sóng":"254nm","Tuổi thọ":"9000h"}',null,null),
('NM-061','Đèn UV phòng sạch 30W (phòng 2)','Tiệt trùng','Phòng sạch B','Philips','TUV 30W/G30T8','PHI-UV30-061','active','{"Công suất UV":"9W","Bước sóng":"254nm","Tuổi thọ":"9000h"}',null,null),
('NM-062','Máy rửa chai tự động','Tiệt trùng','Xưởng đóng gói','Bosch','RRN 3480','BOS-RRN3480-062','active','{"Năng suất":"120 chai/phút","Chất tẩy":"5 giai đoạn"}',null,null),
('NM-063','Nồi hấp autoclave 500L (xưởng)','Tiệt trùng','Xưởng sản xuất','Getinge','HS6611','GET-HS6611-063','active','{"Thể tích":"500L","Nhiệt độ":"121°C","Ghi log":"21 CFR Part 11"}',null,null),

-- ── Tiện ích (12) ────────────────────────────────────────────
('NM-064','Máy nén khí dầu 15 kW','Tiện ích','Phòng nén khí','Atlas Copco','GA15','ATL-GA15-064','active','{"Công suất":"15 kW","Lưu lượng":"2.55 m³/min","Áp suất":"10 bar"}',null,null),
('NM-065','Máy nén khí không dầu 11 kW','Tiện ích','Phòng nén khí','Atlas Copco','SF11','ATL-SF11-065','active','{"Công suất":"11 kW","Lưu lượng":"1.9 m³/min","Áp suất":"8 bar"}',null,null),
('NM-066','Máy sấy khí lạnh 3.6 m³/min','Tiện ích','Phòng nén khí','SMC','IDU6E2-23','SMC-IDU6-066','active','{"Lưu lượng":"3.6 m³/min","Điểm sương":"-17°C","Áp suất":"16 bar"}',null,null),
('NM-067','Bình tích khí 1000L','Tiện ích','Phòng nén khí','Nội địa','ATK-1000','ND-ATK1K-067','active','{"Thể tích":"1000L","Áp suất":"13 bar","Vật liệu":"CS"}',null,null),
('NM-068','Máy phát điện dự phòng 250 kVA','Tiện ích','Nhà máy điện','Cummins','C250D5','CUM-C250-068','active','{"Công suất":"250 kVA","Diesel":"60L/h","Tự khởi động":"<10s"}',null,null),
('NM-069','UPS 30 kVA phòng sạch','Tiện ích','Phòng sạch A','Eaton','9395P30','EAT-9395-069','active','{"Công suất":"30 kVA","Pin":"VRLA","Thời gian dự phòng":"15 phút"}',null,null),
('NM-070','Hệ thống HVAC phòng sạch ISO 7','Tiện ích','Phòng sạch A','Daikin','FDXS35F','DAI-FDXS-070','active','{"Cấp sạch":"ISO 7","ACH":"20","HEPA":"H14","ΔP":"+15 Pa"}',null,null),
('NM-071','Hệ thống HVAC phòng sạch ISO 8','Tiện ích','Phòng sạch B','Daikin','FDXS35F','DAI-FDXS-071','active','{"Cấp sạch":"ISO 8","ACH":"15","HEPA":"H13","ΔP":"+10 Pa"}',null,null),
('NM-072','Máy bơm nước cứu hỏa','Tiện ích','Nhà bơm','Grundfos','TP 65-240/4','GRU-TP65-072','active','{"Lưu lượng":"65 m³/h","Cột áp":"24m","Motor":"4 kW"}',null,null),
('NM-073','Hệ thống xử lý nước thải','Tiện ích','Khu xử lý','Nội địa','HTNT-500','ND-HTNT-073','active','{"Công suất":"500 L/h","COD đầu ra":"<50 mg/L","Tiêu chuẩn":"QCVN 40"}',null,null),
('NM-074','Tủ điện điều khiển trung tâm','Tiện ích','Phòng kỹ thuật','Schneider','Prisma P','SCH-PRP-074','active','{"Cấp bảo vệ":"IP54","Busbar":"630A","Breaker chính":"630A"}',null,null),
('NM-075','Hệ thống chuông báo cháy','Tiện ích','Toàn nhà máy','Siemens','Cerberus FIT','SIE-CFIT-075','active','{"Điểm giám sát":"128","Giao tiếp":"BACnet","Pin dự phòng":"72h"}',null,null),

-- ── Vận chuyển & Lưu trữ (8) ─────────────────────────────────
('NM-076','Xe nâng điện 1.5 tấn','Vận chuyển & Lưu trữ','Kho nguyên liệu','Toyota','8FBE15T','TOY-8FBE15-076','active','{"Tải trọng":"1500 kg","Nâng cao":"3m","Pin":"48V/600Ah"}',null,null),
('NM-077','Xe kéo hàng điện','Vận chuyển & Lưu trữ','Xưởng sản xuất','Nội địa','XKH-500','ND-XKH500-077','active','{"Tải trọng":"500 kg","Tốc độ":"6 km/h","Pin":"24V"}',null,null),
('NM-078','Pallet jack thủy lực 2 tấn (A)','Vận chuyển & Lưu trữ','Kho thành phẩm','Crown','WP 3000','CRO-WP3K-078','active','{"Tải trọng":"2000 kg","Nâng cao":"200mm"}',null,null),
('NM-079','Pallet jack thủy lực 2 tấn (B)','Vận chuyển & Lưu trữ','Kho nguyên liệu','Crown','WP 3000','CRO-WP3K-079','active','{"Tải trọng":"2000 kg","Nâng cao":"200mm"}',null,null),
('NM-080','Thang nâng người 6m','Vận chuyển & Lưu trữ','Kho cao','JLG','1930ES','JLG-1930-080','active','{"Chiều cao nâng":"5.8m","Tải trọng":"227kg","Pin":"24V"}',null,null),
('NM-081','Băng tải kho 10m','Vận chuyển & Lưu trữ','Kho thành phẩm','Nội địa','BT-1000','ND-BT1K-081','active','{"Chiều dài":"10m","Tải trọng":"200 kg/m","Tốc độ":"0.3 m/s"}',null,null),
('NM-082','Cân sàn 3 tấn','Vận chuyển & Lưu trữ','Kho nguyên liệu','Mettler Toledo','ICS4','MT-ICS4-082','active','{"Tải trọng":"3000 kg","Độ phân giải":"0.5 kg","Sàn cân":"1.5x1.5m"}','2025-07-01',12),
('NM-083','Cân bàn 150 kg','Vận chuyển & Lưu trữ','Xưởng sản xuất','Mettler Toledo','ICS4','MT-ICS4-083','active','{"Tải trọng":"150 kg","Độ phân giải":"0.05 kg","Kết nối":"RS232"}','2025-07-01',12);
